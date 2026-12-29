import { z } from 'zod';

import { horasDelDia, leerHorario } from '@/features/ajustes';
import { AREAS_CON_BLOQUES, type AreaConBloques } from '@/shared/areas/areas';
import type { BloqueDelDia } from '@/shared/bloques/proveedor';
import { guardarFila, idDeDia, nuevoId, usarBase } from '@/shared/datos';
import { escribirHora } from '@/shared/fechas/hora';
import { fechaLocal, inicioDeFecha, momentoDelDia, sumarDias } from '@/shared/fechas/momento';
import { ahoraMismo } from '@/shared/fechas/usar-ahora';

import { CIERRES, estaAbierto, jornada, NOMBRE_CIERRE, type Cierre } from '../domain/dia';
import { huecoParecido } from '../domain/huecos';
import { cerrarHoy } from './cierre';
import {
  bloqueDeFila,
  SQL_BLOQUE,
  SQL_BLOQUES_DEL_DIA,
  SQL_ULTIMOS_BLOQUES,
  type FilaDeBloque,
} from './filas';

const Fecha = z.iso.date();
const DURACION_MAXIMA = 24 * 60;
const EsquemaDeTramo = z
  .object({ inicio: z.int().min(0).max(2880), fin: z.int().max(2880) })
  .refine(({ inicio, fin }) => fin > inicio && fin - inicio <= DURACION_MAXIMA);

const instante = (fecha: string, minuto: number): string =>
  momentoDelDia(inicioDeFecha(fecha), minuto).toISOString();

/** Crea el día si falta y copia sus horas: un cambio en Ajustes rige desde el siguiente (HU-HOY-01). */
export async function asegurarDia(fecha: string): Promise<string> {
  const { base, dueno } = usarBase();
  const id = idDeDia(dueno, Fecha.parse(fecha));
  if (await base.getOptional('select id from dia where id = ?', [id])) return id;
  const horario = await leerHorario();
  const horas = horario && horasDelDia(horario, inicioDeFecha(fecha));
  await guardarFila('dia', id, {
    fecha,
    ...(horas && { hora_cierre: escribirHora(horas.cierre) }),
    ...(horas && horas.despertar !== null && { hora_despertar: escribirHora(horas.despertar) }),
    ...(horario && { hora_limite_organiza: escribirHora(horario.limiteOrganiza) }),
  });
  return id;
}

export const ENERGIAS = ['baja', 'normal', 'alta'] as const;
export type Energia = (typeof ENERGIAS)[number];
const EsquemaDeLlegada = z.strictObject({
  energia: z.enum(ENERGIAS).optional(),
  sueno: z.number().min(0).max(24).multipleOf(0.5).optional(),
});

/** Cómo llega al día. Lo que no responde se queda sin escribir (HU-HOY-02). */
export async function guardarLlegada(
  fecha: string,
  llegada: z.input<typeof EsquemaDeLlegada>,
): Promise<void> {
  const { energia, sueno } = EsquemaDeLlegada.parse(llegada);
  if (energia === undefined && sueno === undefined) return;
  await guardarFila('dia', await asegurarDia(fecha), {
    ...(energia && { energia }),
    ...(sueno !== undefined && { horas_sueno: sueno }),
  });
}

/** Desde aquí Organiza tu día no vuelve a salir hoy (HU-HOY-01 y 06). */
export async function comenzarDia(fecha: string, focoId: string | null): Promise<void> {
  await guardarFila('dia', await asegurarDia(fecha), {
    estado: 'en_curso',
    bloque_foco_id: z.uuid().nullable().parse(focoId),
  });
}

const EsquemaDeObjeto = z.strictObject({
  tipo: z.enum(['rutina', 'sesion_gym', 'tarea', 'tema', 'libro']),
  id: z.uuid(),
});
const EsquemaDeBloque = z.strictObject({
  fecha: Fecha,
  tramo: EsquemaDeTramo,
  area: z.enum(AREAS_CON_BLOQUES),
  titulo: z.string().trim().max(120).optional(),
  origen: z.enum(['plan', 'sugerencia', 'registro_rapido']).default('plan'),
  objeto: EsquemaDeObjeto.optional(),
});

/** Pone un bloque en el calendario. Puede cruzarse con otro: Hoy lo avisa (HU-HOY-11). */
export async function crearBloque(datos: z.input<typeof EsquemaDeBloque>): Promise<string> {
  const { fecha, tramo, area, titulo, origen, objeto } = EsquemaDeBloque.parse(datos);
  const id = nuevoId();
  const diaId = await asegurarDia(fecha);
  await guardarFila('bloque', id, {
    dia_id: diaId,
    inicio: instante(fecha, tramo.inicio),
    fin: instante(fecha, tramo.fin),
    area,
    estado: 'planeado',
    origen,
    ...(titulo && { titulo }),
    ...(objeto && { objeto_tipo: objeto.tipo, objeto_id: objeto.id }),
  });
  if (origen !== 'registro_rapido') await reabrirDia(diaId);
  return id;
}

/** Planear algo más en un día que ya se había cerrado lo pone otra vez en marcha. */
async function reabrirDia(id: string): Promise<void> {
  const cerrado = await usarBase().base.getOptional(
    "select id from dia where id = ? and estado = 'cerrado'",
    [id],
  );
  if (cerrado) await guardarFila('dia', id, { estado: 'en_curso', cerrado_en: null });
}

export const leerBloquesDelDia = async (fecha: string): Promise<readonly BloqueDelDia[]> =>
  (await usarBase().base.getAll<FilaDeBloque>(SQL_BLOQUES_DEL_DIA, [fecha])).map(bloqueDeFila);

/** Los últimos que se planearon en un área, para saber a qué hora suele hacerse. */
export const leerUltimosBloques = async (
  area: AreaConBloques,
  cuantos: number,
): Promise<readonly BloqueDelDia[]> =>
  (await usarBase().base.getAll<FilaDeBloque>(SQL_ULTIMOS_BLOQUES, [area, cuantos])).map(
    bloqueDeFila,
  );

/** Cambia lo que se va a trabajar en un bloque, sin moverlo. */
export async function cambiarObjeto(
  id: string,
  { titulo, ...objeto }: { readonly titulo: string; readonly tipo: string; readonly id: string },
): Promise<void> {
  const { tipo, id: objetoId } = EsquemaDeObjeto.parse(objeto);
  await guardarFila('bloque', id, { titulo, objeto_tipo: tipo, objeto_id: objetoId });
}

export async function leerBloque(id: string): Promise<BloqueDelDia | null> {
  const fila = await usarBase().base.getOptional<FilaDeBloque>(SQL_BLOQUE, [id]);
  return fila && bloqueDeFila(fila);
}

/** Cambia la hora o la duración dentro del mismo día. */
export async function moverBloque(id: string, a: z.input<typeof EsquemaDeTramo>): Promise<void> {
  const { inicio, fin } = EsquemaDeTramo.parse(a);
  const bloque = await leerBloque(id);
  if (!bloque) return;
  await guardarFila('bloque', id, {
    inicio: instante(bloque.fecha, inicio),
    fin: instante(bloque.fecha, fin),
  });
}

/**
 * Pasa el bloque a otro día y devuelve el id del nuevo (HU-HOY-10). El original queda `movido`: ni se ve ni
 * cuenta. Primero se crea el nuevo; si la app se cierra a la mitad, sobra uno, pero no se pierde.
 */
export async function pasarAOtroDia(
  id: string,
  fecha: string,
  a: z.input<typeof EsquemaDeTramo>,
): Promise<string | null> {
  const bloque = await leerBloque(id);
  if (!bloque) return null;
  const { objetoTipo: tipo, objetoId } = bloque;
  const nuevo = await crearBloque({
    fecha,
    tramo: a,
    area: bloque.area,
    titulo: bloque.titulo ?? undefined,
    // `crearBloque` valida el tipo.
    ...(tipo && objetoId && { objeto: { tipo: tipo as 'rutina', id: objetoId } }),
  });
  await guardarFila('bloque', id, { estado: 'movido' });
  return nuevo;
}

/** Lo pasa a mañana, a la misma hora si está libre. Si no cabe, conserva la hora y mañana se avisa el cruce. */
export async function pasarAManana(id: string): Promise<string | null> {
  const bloque = await leerBloque(id);
  if (!bloque) return null;
  const manana = sumarDias(bloque.fecha, 1);
  const horario = await leerHorario();
  const horas = horario && horasDelDia(horario, inicioDeFecha(manana));
  const ocupados = await leerBloquesDelDia(manana);
  const tramo = { inicio: bloque.inicio, fin: bloque.fin };
  const libre = horas && huecoParecido(ocupados, tramo, jornada(horas.despertar, horas.cierre));
  return pasarAOtroDia(id, manana, libre ?? tramo);
}

/** Lo saca del día sin ponerlo en otro. */
export const quitarBloque = (id: string): Promise<void> =>
  guardarFila('bloque', id, { estado: 'quitado' });

/** Deshace `pasarAOtroDia` y `quitarBloque`. */
export async function devolverBloque(id: string, creado?: string): Promise<void> {
  await guardarFila('bloque', id, { estado: 'planeado' });
  if (creado) await guardarFila('bloque', creado, { estado: 'quitado' });
}

/** Algo que se hizo fuera del plan: queda hecho, a la hora en que se hizo (HU-HOY-12). */
export async function registrarHecho(
  datos: Omit<z.input<typeof EsquemaDeBloque>, 'origen'>,
): Promise<string> {
  const id = await crearBloque({ ...datos, origen: 'registro_rapido' });
  await cerrarBloque(id, 'hecho');
  return id;
}

/** Se empezó en la herramienta de su sección. */
export const ponerEnCurso = (id: string): Promise<void> =>
  guardarFila('bloque', id, { estado: 'en_curso' });

const EsquemaDeResultado = z.strictObject({
  /** Lo que muestra Hoy. Sin él, solo cómo fue. */
  resumen: z.string().optional(),
  /** Lo que muestra el resumen de la noche. */
  detalle: z.string().optional(),
  minutos: z.int().min(0).optional(),
});

/**
 * Cierra el bloque; repetirlo lo corrige. Si era lo último que quedaba del plan de hoy, también cierra el día
 * (HU-HOY-13, criterio 1).
 */
export async function cerrarBloque(
  id: string,
  como: Cierre,
  resultado: z.input<typeof EsquemaDeResultado> = {},
): Promise<void> {
  const cierre = z.enum(CIERRES).parse(como);
  const deLaSeccion = EsquemaDeResultado.parse(resultado);
  const bloque = await leerBloque(id);
  if (!bloque) return;
  await guardarFila('bloque', id, {
    estado: cierre === 'no_hecho' ? 'sin_cerrar' : cierre,
    resultado: JSON.stringify({
      resumen: NOMBRE_CIERRE[cierre],
      ...deLaSeccion,
      ...(cierre === 'no_hecho' && { motivo: cierre }),
    }),
  });
  const ahora = ahoraMismo();
  if (!bloque.delPlan || bloque.fecha !== fechaLocal(ahora)) return;
  const quedan = (await leerBloquesDelDia(bloque.fecha)).some(({ estado }) => estaAbierto(estado));
  if (!quedan) await cerrarHoy(idDeDia(usarBase().dueno, bloque.fecha), ahora);
}
