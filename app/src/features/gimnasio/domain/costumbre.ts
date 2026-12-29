import type { Tramo } from '@/shared/bloques/bloque';

const DURACION_SUGERIDA = 60;
const PASO = 5;

const mediana = (valores: readonly number[]): number => {
  const orden = [...valores].sort((a, b) => a - b);
  return orden[Math.floor((orden.length - 1) / 2)] ?? 0;
};
const aCinco = (minuto: number): number => Math.round(minuto / PASO) * PASO;

/** A qué hora y cuánto entrena normalmente. Sin entrenos anteriores no hay hora que proponer. */
export function costumbre(entrenos: readonly Tramo[]): {
  readonly inicio: number | null;
  readonly minutos: number;
} {
  if (entrenos.length === 0) return { inicio: null, minutos: DURACION_SUGERIDA };
  return {
    inicio: aCinco(mediana(entrenos.map(({ inicio }) => inicio))),
    minutos: Math.max(PASO, aCinco(mediana(entrenos.map(({ inicio, fin }) => fin - inicio)))),
  };
}
