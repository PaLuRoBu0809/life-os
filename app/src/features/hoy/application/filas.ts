import type { AreaConBloques } from '@/shared/areas/areas';
import type { EstadoBloque } from '@/shared/bloques/bloque';
import type { BloqueDelDia } from '@/shared/bloques/proveedor';
import type { Fila } from '@/shared/datos';
import { minutoDesde } from '@/shared/fechas/momento';

export type FilaDeBloque = Fila<'bloque'> & { readonly fecha: string };

const COLUMNAS = 'bloque.*, dia.fecha from bloque join dia on dia.id = bloque.dia_id';

/** Los de un día. Uno movido a otro día o quitado ya no está en este. */
export const SQL_BLOQUES_DEL_DIA = `select ${COLUMNAS}
  where dia.fecha = ? and bloque.borrado_en is null and bloque.estado not in ('movido', 'quitado')
  order by bloque.inicio, bloque.fin`;

export const SQL_ULTIMOS_BLOQUES = `select ${COLUMNAS}
  where bloque.area = ? and bloque.borrado_en is null and bloque.estado not in ('movido', 'quitado')
  order by bloque.inicio desc limit ?`;

export const SQL_BLOQUE = `select ${COLUMNAS} where bloque.id = ? and bloque.borrado_en is null`;

/** Todos, también los movidos y quitados: que falte uno también cambia el resumen. */
export const SQL_BLOQUES_DESDE = `select ${COLUMNAS}
  where dia.fecha between ? and ? and bloque.borrado_en is null order by bloque.inicio, bloque.fin`;

export const SQL_VERSIONES_DESDE = `select bloque.id, bloque.actualizado_en from bloque
  join dia on dia.id = bloque.dia_id where dia.fecha between ? and ? order by bloque.id`;

export function leerResultado(texto: string | null): Readonly<Record<string, unknown>> {
  if (!texto) return {};
  const leido: unknown = JSON.parse(texto);
  return typeof leido === 'object' && leido !== null ? { ...leido } : {};
}

export function bloqueDeFila(fila: FilaDeBloque): BloqueDelDia {
  const { resumen, detalle, minutos, motivo } = leerResultado(fila.resultado);
  return {
    id: fila.id,
    fecha: fila.fecha,
    inicio: minutoDesde(fila.fecha, new Date(fila.inicio ?? '')),
    fin: minutoDesde(fila.fecha, new Date(fila.fin ?? '')),
    // Los dos los limita Postgres con un `check`.
    area: fila.area as AreaConBloques,
    estado: (fila.estado ?? 'planeado') as EstadoBloque,
    titulo: fila.titulo,
    objetoTipo: fila.objeto_tipo,
    objetoId: fila.objeto_id,
    resumen: typeof resumen === 'string' ? resumen : null,
    detalle: typeof detalle === 'string' ? detalle : null,
    minutos: typeof minutos === 'number' ? minutos : null,
    noHecho: motivo === 'no_hecho',
    delPlan: fila.origen !== 'registro_rapido',
  };
}
