import { aUnDecimal } from '@/shared/numeros/numero';

/** Peso, repeticiones y RIR (reps que quedaron en reserva: 0 = al fallo, 5 = cinco o más). Peso 0: peso corporal. */
export type Marca = { readonly peso: number; readonly reps: number; readonly rir: number };

export const LIMITES = {
  peso: { minimo: 0, maximo: 999 },
  reps: { minimo: 1, maximo: 100 },
  rir: { minimo: 0, maximo: 5 },
} as const;

const REPS_MAXIMAS_PARA_1RM = 12;

/** Epley con las repeticiones posibles. `null` si pasan de 12 (pierde precisión) o es peso corporal (HU-GYM-15). */
export function estimarUnoRm({ peso, reps, rir }: Marca): number | null {
  if (peso <= 0 || reps + rir > REPS_MAXIMAS_PARA_1RM) return null;
  return aUnDecimal(peso * (1 + (reps + rir) / 30));
}

/** La serie con el mayor 1RM; entre iguales, la primera. `null`: ninguna sirve para estimarlo. */
export function mejorUnoRm(
  series: readonly Marca[],
): { readonly numero: number; readonly unoRm: number } | null {
  let mejor: { numero: number; unoRm: number } | null = null;
  for (const [i, serie] of series.entries()) {
    const unoRm = estimarUnoRm(serie);
    if (unoRm !== null && unoRm > (mejor?.unoRm ?? 0)) mejor = { numero: i + 1, unoRm };
  }
  return mejor;
}

/** Repeticiones que habría hecho al fallo, sin límite: sirve para comparar series que no dan 1RM. */
const fuerza = ({ peso, reps, rir }: Marca): number => (peso || 1) * (30 + reps + rir);

export const mejorSerie = <T extends Marca>(series: readonly T[]): T | null =>
  series.reduce<T | null>(
    (mejor, serie) => (mejor && fuerza(mejor) >= fuerza(serie) ? mejor : serie),
    null,
  );

export const calcularVolumen = (series: readonly Marca[]): number =>
  aUnDecimal(series.reduce((suma, { peso, reps }) => suma + peso * reps, 0));

/** RIR máximo de una serie efectiva, mientras la persona no lo cambie. */
export const UMBRAL_SUGERIDO = 3;

/** Cuenta para el volumen semanal por músculo (HU-GYM-26). */
export const esEfectiva = ({ rir }: Marca, umbral: number): boolean => rir <= umbral;

/** Cambio en %, sin decimales. `null`: no hay con qué comparar. */
export const calcularCambio = (hoy: number, antes: number): number | null =>
  antes > 0 ? Math.round(((hoy - antes) / antes) * 100) : null;

/**
 * Repeticiones de más o de menos frente al objetivo. Con otro peso, se pasan a las que equivaldrían con el del
 * objetivo (misma fórmula de 1RM). El RIR no entra: 20 × 9 con RIR 1 cumple un objetivo de 20 × 9 con RIR 2.
 */
export function compararConObjetivo(serie: Marca, objetivo: Marca): number {
  const proporcion = objetivo.peso > 0 ? serie.peso / objetivo.peso : 1;
  const diferencia = Math.round(proporcion * (30 + serie.reps) - 30 - objetivo.reps);
  return diferencia === 0 ? 0 : diferencia;
}

/** El resultado del ejercicio es el de su mejor serie frente al objetivo. */
export const resultadoDelEjercicio = (
  series: readonly Marca[],
  objetivo: Marca | null,
): number | null =>
  objetivo && series.length > 0
    ? Math.max(...series.map((serie) => compararConObjetivo(serie, objetivo)))
    : null;

export type Propuesta = Marca & { readonly tipo: 'subir' | 'mantener' | 'bajar' };

/** Quedarse así de lejos del objetivo sugiere que el peso es mucho. */
const REPS_PARA_BAJAR = -3;

/** Qué intentar la próxima vez (HU-GYM-14, criterio 2). La persona la acepta o la cambia. */
export function proponerObjetivo(
  series: readonly Marca[],
  objetivo: Marca | null,
  incremento: number,
): Propuesta | null {
  const mejor = mejorSerie(series);
  if (!mejor) return null;
  const resultado = resultadoDelEjercicio(series, objetivo);
  if (!objetivo || resultado === null) {
    const { peso, reps, rir } = mejor;
    return { tipo: 'mantener', peso, reps, rir };
  }
  const { peso, reps, rir } = objetivo;
  if (resultado > 0) {
    const enTodas = series.every((serie) => compararConObjetivo(serie, objetivo) >= 0);
    const base = Math.max(peso, mejor.peso);
    if (enTodas && base > 0) {
      const nuevo = Math.min(base + incremento, LIMITES.peso.maximo);
      return { tipo: 'subir', peso: nuevo, reps: Math.max(1, reps - 1), rir };
    }
    return { tipo: 'subir', peso, reps: Math.min(reps + 1, LIMITES.reps.maximo), rir };
  }
  if (resultado <= REPS_PARA_BAJAR && peso > incremento) {
    return { tipo: 'bajar', peso: peso - incremento, reps, rir };
  }
  return { tipo: 'mantener', peso, reps, rir };
}
