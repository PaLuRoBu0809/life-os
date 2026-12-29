import { z } from 'zod';

import { horasDelDia, leerHorario } from '@/features/ajustes';
import { AREAS_CON_BLOQUES } from '@/shared/areas/areas';
import type { BloqueDelDia } from '@/shared/bloques/proveedor';
import { guardarFila, idDeDia, nuevoId, usarBase } from '@/shared/datos';
import { escribirHora } from '@/shared/fechas/hora';
import { inicioDeFecha, momentoDelDia } from '@/shared/fechas/momento';

import { CIERRES, NOMBRE_CIERRE, type Cierre } from '../domain/dia';
import { bloqueDeFila, leerResultado, SQL_BLOQUE, type FilaDeBloque } from './filas';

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

const EsquemaDeBloque = z.strictObject({
  fecha: Fecha,
  tramo: EsquemaDeTramo,
  area: z.enum(AREAS_CON_BLOQUES),
  titulo: z.string().trim().max(120).optional(),
  origen: z.enum(['plan', 'sugerencia', 'registro_rapido']).default('plan'),
  objeto: z
    .strictObject({
      tipo: z.enum(['rutina', 'sesion_gym', 'tarea', 'tema', 'libro']),
      id: z.uuid(),
    })
    .optional(),
});

/** Pone un bloque en el calendario. Puede cruzarse con otro: Hoy lo avisa (HU-HOY-11). */
export async function crearBloque(datos: z.input<typeof EsquemaDeBloque>): Promise<string> {
  const { fecha, tramo, area, titulo, origen, objeto } = EsquemaDeBloque.parse(datos);
  const id = nuevoId();
  await guardarFila('bloque', id, {
    dia_id: await asegurarDia(fecha),
    inicio: instante(fecha, tramo.inicio),
    fin: instante(fecha, tramo.fin),
    area,
    estado: 'planeado',
    origen,
    ...(titulo && { titulo }),
    ...(objeto && { objeto_tipo: objeto.tipo, objeto_id: objeto.id }),
  });
  return id;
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

/** Cierre simple de las áreas que aún no tienen herramienta (decisión R1-2). Repetirlo lo corrige. */
export async function cerrarBloque(id: string, como: Cierre): Promise<void> {
  const cierre = z.enum(CIERRES).parse(como);
  const fila = await usarBase().base.getOptional<FilaDeBloque>(SQL_BLOQUE, [id]);
  if (!fila) return;
  const { motivo: _anterior, ...resultado } = leerResultado(fila.resultado);
  await guardarFila('bloque', id, {
    estado: cierre === 'no_hecho' ? 'sin_cerrar' : cierre,
    resultado: JSON.stringify({
      ...resultado,
      resumen: NOMBRE_CIERRE[cierre],
      ...(cierre === 'no_hecho' && { motivo: cierre }),
    }),
  });
}
