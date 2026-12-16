import { supabase } from '@/shared/supabase/cliente.ts';
import { esquemaMetrica, type Metrica } from '../domain/metrica.ts';

/** Columnas de `metrica_personalizada` que se leen (también desde el select anidado de hábitos). */
export const COLUMNAS_METRICA =
  'id, nombre, forma, unidad, meta, periodo, direccion, rango_min, rango_max, opciones, principal, orden' as const;

export interface FilaMetrica {
  readonly id: string;
  readonly nombre: string;
  readonly forma: string;
  readonly unidad: string | null;
  readonly meta: number | null;
  readonly periodo: string | null;
  readonly direccion: string | null;
  readonly rango_min: number | null;
  readonly rango_max: number | null;
  readonly opciones: string[];
  readonly principal: boolean;
  readonly orden: number;
}

export function metricaDesdeFila(fila: FilaMetrica): Metrica | null {
  const metrica = esquemaMetrica.safeParse({
    id: fila.id,
    nombre: fila.nombre,
    forma: fila.forma,
    unidad: fila.unidad ?? '',
    meta: fila.meta,
    periodo: fila.periodo ?? 'SEMANAL',
    direccion: fila.direccion ?? 'MAS',
    rango: fila.rango_min !== null && fila.rango_max !== null ? [fila.rango_min, fila.rango_max] : null,
    opciones: fila.opciones,
    principal: fila.principal,
  });
  return metrica.success ? metrica.data : null;
}

/** Métricas ordenadas; las que no cumplen el esquema se omiten. */
export const metricasDesdeFilas = (filas: readonly FilaMetrica[]): readonly Metrica[] =>
  [...filas].sort((a, b) => a.orden - b.orden).flatMap((fila) => metricaDesdeFila(fila) ?? []);

/** Guarda las métricas de un hábito recién creado (HU-15). */
export async function guardarMetricas(habitoId: string, metricas: readonly Metrica[]): Promise<void> {
  if (metricas.length === 0) return;
  const { error } = await supabase.from('metrica_personalizada').insert(
    metricas.map((metrica, orden) => ({
      id: metrica.id,
      habito_id: habitoId,
      nombre: metrica.nombre.trim(),
      forma: metrica.forma,
      unidad: metrica.unidad.trim() || null,
      meta: metrica.meta,
      periodo: metrica.periodo,
      direccion: metrica.direccion,
      rango_min: metrica.rango?.[0] ?? null,
      rango_max: metrica.rango?.[1] ?? null,
      opciones: [...metrica.opciones],
      principal: metrica.principal,
      orden,
    })),
  );
  if (error) throw error;
}
