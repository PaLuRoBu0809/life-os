import type { CommonPowerSyncDatabase, CrudEntry } from '@powersync/common';
import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js';
import { v5 } from 'uuid';

import { convertirParaSubir } from './convertir';
import type { NombreDeTabla } from './esquema';
import { buscarReemplazo, textoDeRechazo, textoDeReemplazo } from './reemplazo';

type Version = { readonly actualizado_en: string };
type Aviso = { readonly clave: string; readonly tipo: string; readonly texto: string };

/** Nadie los edita: los calcula la app, y si dos teléfonos difieren se rehacen. */
const SIN_AVISO: readonly string[] = ['aviso', 'resumen_dia'];

/** Datos que Postgres nunca aceptará (clases 22 y 23). Reintentar bloquearía para siempre lo que viene detrás. */
const esRechazoDefinitivo = ({ code }: PostgrestError): boolean => /^2[23]/.test(code ?? '');

function revisar(error: PostgrestError | null): void {
  if (error) throw new Error(`No se pudo subir: ${error.code} ${error.message}`);
}

/** Sube un cambio y devuelve el aviso para la bandeja, si hace falta. */
async function subirCambio(
  cliente: SupabaseClient,
  dueno: string,
  cambio: CrudEntry,
  deEsteTelefono: readonly string[],
): Promise<Aviso | null> {
  const tabla = cambio.table as NombreDeTabla;
  const fila = convertirParaSubir(tabla, cambio.opData ?? {});
  const leerVersion = async (): Promise<string | null> => {
    const { data, error } = await cliente
      .from(tabla)
      .select('actualizado_en')
      .eq('id', cambio.id)
      .maybeSingle<Version>();
    revisar(error);
    return data?.actualizado_en ?? null;
  };

  const esNueva = cambio.op === 'PUT';
  const antes = esNueva ? null : await leerVersion();
  // El perfil nace con la cuenta. Insertarlo exigiría un nombre, y quien no lo escribió perdería lo demás.
  const { data, error } =
    esNueva && tabla !== 'perfil'
      ? await cliente
          .from(tabla)
          .upsert({ ...fila, id: cambio.id, user_id: dueno })
          .select('actualizado_en')
      : await cliente.from(tabla).update(fila).eq('id', cambio.id).select('actualizado_en');

  if (error && esRechazoDefinitivo(error)) {
    return {
      clave: `rechazo:${cambio.id}:${cambio.clientId}`,
      tipo: 'cambio_rechazado',
      texto: textoDeRechazo(tabla),
    };
  }
  revisar(error);

  // El trigger `conservar_mas_reciente` no devuelve la fila cuando descarta un cambio viejo.
  const aceptado = (data?.length ?? 0) > 0;
  const enLaNube = aceptado ? antes : await leerVersion();
  if (!enLaNube) return null;
  const reemplazo = buscarReemplazo({
    vista: cambio.previousValues?.actualizado_en ?? null,
    enLaNube,
    mia: String(fila.actualizado_en),
    deEsteTelefono,
    aceptado,
  });
  if (!reemplazo) return null;
  return {
    clave: `reemplazo:${cambio.id}:${Date.parse(reemplazo.quedo)}:${Date.parse(reemplazo.reemplazado)}`,
    tipo: 'cambio_reemplazado',
    texto: textoDeReemplazo(tabla, reemplazo),
  };
}

/** El id sale de la clave: si la subida se repite, el aviso no. */
async function avisar(
  database: CommonPowerSyncDatabase,
  dueno: string,
  { clave, tipo, texto }: Aviso,
): Promise<void> {
  const id = v5(clave, dueno);
  if (await database.getOptional('select id from aviso where id = ?', [id])) return;
  const ahora = new Date().toISOString();
  await database.execute(
    `insert into aviso (id, user_id, grupo, tipo, texto, creado_en, actualizado_en)
     values (?, ?, 'para_actuar', ?, ?, ?, ?)`,
    [id, dueno, tipo, texto, ahora, ahora],
  );
}

/**
 * Lleva a Supabase lo escrito en el teléfono, con la sesión de la persona: RLS vale en cada escritura.
 * Si algo falla lanza un error y PowerSync lo vuelve a intentar; repetir un cambio no lo duplica.
 */
export const crearSubida =
  (cliente: SupabaseClient, dueno: string) =>
  async ({ database }: { readonly database: CommonPowerSyncDatabase }): Promise<void> => {
    const transaccion = await database.getNextCrudTransaction();
    if (!transaccion) return;

    for (const cambio of transaccion.crud) {
      if (cambio.op === 'DELETE') continue; // Se borra con `borrado_en`, nunca de verdad.
      const local = await database.getOptional<Version>(
        `select actualizado_en from ${cambio.table} where id = ?`,
        [cambio.id],
      );
      const deEsteTelefono = [
        ...transaccion.crud
          .filter(({ id, opData }) => id === cambio.id && opData?.actualizado_en)
          .map(({ opData }) => String(opData?.actualizado_en)),
        ...(local ? [local.actualizado_en] : []),
      ];
      const aviso = await subirCambio(cliente, dueno, cambio, deEsteTelefono);
      if (aviso && !SIN_AVISO.includes(cambio.table)) await avisar(database, dueno, aviso);
    }
    await transaccion.complete();
  };
