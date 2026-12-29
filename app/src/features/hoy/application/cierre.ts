import { z } from 'zod';

import { AREAS_CON_BLOQUES } from '@/shared/areas/areas';
import { guardarFila, idPorFecha, usarBase, type Fila } from '@/shared/datos';
import { fechaLocal, sumarDias } from '@/shared/fechas/momento';

import { estaAbierto } from '../domain/dia';
import { resumirDia, VERSION_FORMULA, type ResumenDelDia } from '../domain/resumen';
import { bloqueDeFila, SQL_BLOQUES_DESDE, type FilaDeBloque } from './filas';

/**
 * Lo que la app guarda sola lleva la hora de la versión que cambió, no la de ahora. Así pierde contra lo que la
 * persona haya hecho en otro teléfono que todavía no se sincroniza.
 */
const SIN_ADELANTARSE = 0;

/** Días cuyo resumen se mantiene al corriente: los 28 de la constancia y hoy. */
export const DIAS_AL_CORRIENTE = 29;

const SQL_ABIERTOS_DE_ANTES = `select bloque.id, bloque.dia_id, bloque.fin from bloque
  join dia on dia.id = bloque.dia_id
  where dia.fecha < ? and bloque.borrado_en is null and bloque.estado in ('planeado', 'en_curso')`;

const cerrarDia = (id: string, ahora: Date): Promise<void> =>
  guardarFila('dia', id, { estado: 'cerrado', cerrado_en: ahora.toISOString() }, SIN_ADELANTARSE);

/** Pasada la medianoche, lo que quedó abierto se guarda "sin cerrar" (HU-HOY-15). */
export async function cerrarDiasPasados(ahora: Date): Promise<void> {
  const { base } = usarBase();
  const hoy = fechaLocal(ahora);
  const abiertos = await base.getAll<Pick<Fila<'bloque'>, 'id' | 'dia_id' | 'fin'>>(
    SQL_ABIERTOS_DE_ANTES,
    [hoy],
  );
  // Uno que cruza la medianoche sigue hasta su hora de terminar.
  const siguen = abiertos.filter(({ fin }) => Date.parse(fin ?? '') > ahora.getTime());
  for (const bloque of abiertos) {
    if (!siguen.includes(bloque)) {
      await guardarFila('bloque', bloque.id, { estado: 'sin_cerrar' }, SIN_ADELANTARSE);
    }
  }
  const dias = await base.getAll<{ id: string }>(
    "select id from dia where fecha < ? and borrado_en is null and coalesce(estado, '') <> 'cerrado'",
    [hoy],
  );
  for (const { id } of dias) {
    if (!siguen.some(({ dia_id }) => dia_id === id)) await cerrarDia(id, ahora);
  }
}

/** Cierra el día de hoy si no lo estaba. Recibe el id de un día que ya existe. */
export async function cerrarHoy(id: string, ahora: Date): Promise<void> {
  const dia = await usarBase().base.getOptional<Pick<Fila<'dia'>, 'estado'>>(
    'select estado from dia where id = ?',
    [id],
  );
  if (dia && dia.estado !== 'cerrado') await cerrarDia(id, ahora);
}

const EsquemaDeArea = z.object({
  planeados: z.int(),
  hechos: z.int(),
  parciales: z.int(),
  minutos: z.int(),
  resultado: z.string().nullable(),
});
/** Postgres devuelve las claves en otro orden. Leerlas con el esquema las deja siempre igual. */
const EsquemaDeAreas = z.partialRecord(z.enum(AREAS_CON_BLOQUES), EsquemaDeArea);
export const leerAreas = (texto: string | null): ResumenDelDia['areas'] =>
  EsquemaDeAreas.safeParse(JSON.parse(texto ?? '{}')).data ?? {};
const escribirAreas = (leidas: ResumenDelDia['areas']): string => {
  return JSON.stringify(
    Object.fromEntries(
      AREAS_CON_BLOQUES.flatMap((area) => (leidas[area] ? [[area, leidas[area]]] : [])),
    ),
  );
};

const columnasDe = (resumen: ResumenDelDia) => ({
  planeados: resumen.planeados,
  hechos: resumen.hechos,
  parciales: resumen.parciales,
  cumplimiento: resumen.cumplimiento,
  minutos: resumen.minutos,
  areas: escribirAreas(resumen.areas),
  version_formula: VERSION_FORMULA,
});

/**
 * Guarda los números de los últimos días que cambiaron (ADR 0020). Cubre lo que se corrige después y lo que
 * llega de otro teléfono. Cada resumen lleva la hora de su bloque más reciente: entre dos teléfonos gana el que
 * se calculó con los datos más nuevos.
 */
export async function guardarResumenes(hoy: string): Promise<void> {
  const { base, dueno } = usarBase();
  const desde = sumarDias(hoy, 1 - DIAS_AL_CORRIENTE);
  const filas = await base.getAll<FilaDeBloque>(SQL_BLOQUES_DESDE, [desde, hoy]);
  const guardados = await base.getAll<Fila<'resumen_dia'>>(
    'select * from resumen_dia where fecha between ? and ?',
    [desde, hoy],
  );
  for (const fecha of new Set(filas.map((fila) => fila.fecha))) {
    const suyas = filas.filter((fila) => fila.fecha === fecha);
    const bloques = suyas
      .filter(({ estado }) => estado !== 'movido' && estado !== 'quitado')
      .map(bloqueDeFila);
    const guardado = guardados.find((fila) => fila.fecha === fecha);
    if (!guardado && !bloques.some(({ estado }) => !estaAbierto(estado))) continue;
    const nuevo = columnasDe(resumirDia(bloques));
    const igual =
      guardado &&
      Object.entries(nuevo).every(([columna, valor]) =>
        columna === 'areas'
          ? escribirAreas(leerAreas(guardado.areas)) === valor
          : guardado[columna as keyof typeof nuevo] === valor,
      );
    if (igual) continue;
    const masReciente = Math.max(...suyas.map((fila) => Date.parse(fila.actualizado_en ?? '')));
    await guardarFila(
      'resumen_dia',
      idPorFecha('resumen_dia', dueno, fecha),
      { fecha, ...nuevo },
      masReciente,
    );
  }
}
