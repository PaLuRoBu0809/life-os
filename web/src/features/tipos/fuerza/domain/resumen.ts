// Comparativa al cerrar la sesión (HU-50, criterio 11).
import { diasEntre } from '@/shared/fechas.ts';
import { calcularDeltaPct, calcularUnoRm, calcularVolumen, type SerieBase } from './calculos.ts';

export interface SesionAnterior {
  readonly fecha: string;
  readonly series: readonly SerieBase[];
}

export interface ResumenDeEjercicio {
  readonly unoRmKg: number;
  readonly unoRmDeltaPct: number | null;
  readonly volumenKg: number;
  readonly volumenDeltaPct: number | null;
  readonly diasDesdeAnterior: number | null;
  /** Primera vez del ejercicio: sin % (línea base). */
  readonly lineaBase: boolean;
}

export function resumirEjercicio(seriesDeHoy: readonly SerieBase[], anterior: SesionAnterior | null, hoy: string): ResumenDeEjercicio {
  const unoRmKg = calcularUnoRm(seriesDeHoy);
  const volumenKg = calcularVolumen(seriesDeHoy);
  if (!anterior || anterior.series.length === 0) {
    return { unoRmKg, unoRmDeltaPct: null, volumenKg, volumenDeltaPct: null, diasDesdeAnterior: null, lineaBase: true };
  }
  return {
    unoRmKg,
    unoRmDeltaPct: calcularDeltaPct(calcularUnoRm(anterior.series), unoRmKg),
    volumenKg,
    volumenDeltaPct: calcularDeltaPct(calcularVolumen(anterior.series), volumenKg),
    diasDesdeAnterior: diasEntre(anterior.fecha, hoy),
    lineaBase: false,
  };
}

/** "+4,2 %" o "−7,9 %" en español. */
export const formatearDelta = (delta: number): string =>
  `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${Math.abs(delta).toLocaleString('es-CO', { maximumFractionDigits: 1 })} %`;
