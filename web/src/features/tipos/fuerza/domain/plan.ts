// Plan escrito por la persona, real contra plan y propuesta de doble progresión (HU-58, HU-59, P-18).
// Vectores: contracts/vectores-plan-fuerza.json.
import { redondear } from '../../domain/comunes.ts';
import type { SerieBase } from './calculos.ts';

export interface Plan {
  readonly pesoKg: number;
  readonly repeticiones: number;
}

export interface RangoDeRepeticiones {
  readonly repeticionesMin: number;
  readonly repeticionesMax: number;
}

export interface ComparacionDeSerie {
  readonly diferenciaPesoKg: number;
  readonly diferenciaRepeticiones: number;
  readonly cumplePlan: boolean;
}

export interface ComparacionConPlan {
  readonly series: readonly ComparacionDeSerie[];
  readonly porcentajeSeriesQueCumplen: number;
}

const cumple = (plan: Plan, serie: Pick<SerieBase, 'pesoKg' | 'repeticiones'>): boolean =>
  serie.pesoKg >= plan.pesoKg && serie.repeticiones >= plan.repeticiones;

export function compararConPlan(plan: Plan, series: readonly Pick<SerieBase, 'pesoKg' | 'repeticiones'>[]): ComparacionConPlan {
  const comparadas = series.map((serie) => ({
    diferenciaPesoKg: redondear(serie.pesoKg - plan.pesoKg, 1),
    diferenciaRepeticiones: serie.repeticiones - plan.repeticiones,
    cumplePlan: cumple(plan, serie),
  }));
  const cumplen = comparadas.filter((serie) => serie.cumplePlan).length;
  return {
    series: comparadas,
    porcentajeSeriesQueCumplen: comparadas.length === 0 ? 0 : redondear((cumplen / comparadas.length) * 100),
  };
}

export const TIPOS_DE_PROPUESTA = { SUBIR_PESO: 'SUBIR_PESO', SUMAR_REPETICION: 'SUMAR_REPETICION', REPETIR_PLAN: 'REPETIR_PLAN' } as const;
export type TipoDePropuesta = (typeof TIPOS_DE_PROPUESTA)[keyof typeof TIPOS_DE_PROPUESTA];

export interface Propuesta extends Plan {
  readonly tipo: TipoDePropuesta;
}

/**
 * Desde la mejor serie que cumple (más reps; empate, más peso): si llega al tope del rango, sube el peso
 * y vuelve al mínimo; si no, suma una repetición. Si ninguna cumple, repite el plan.
 */
export function proponerPlan(
  plan: Plan,
  rango: RangoDeRepeticiones,
  incrementoKg: number,
  series: readonly Pick<SerieBase, 'pesoKg' | 'repeticiones'>[],
): Propuesta {
  const mejor = series
    .filter((serie) => cumple(plan, serie))
    .reduce<Pick<SerieBase, 'pesoKg' | 'repeticiones'> | null>((actual, serie) => {
      if (!actual) return serie;
      if (serie.repeticiones !== actual.repeticiones) return serie.repeticiones > actual.repeticiones ? serie : actual;
      return serie.pesoKg > actual.pesoKg ? serie : actual;
    }, null);
  if (!mejor) return { tipo: TIPOS_DE_PROPUESTA.REPETIR_PLAN, pesoKg: plan.pesoKg, repeticiones: plan.repeticiones };
  if (mejor.repeticiones >= rango.repeticionesMax) {
    return { tipo: TIPOS_DE_PROPUESTA.SUBIR_PESO, pesoKg: redondear(mejor.pesoKg + incrementoKg, 2), repeticiones: rango.repeticionesMin };
  }
  return { tipo: TIPOS_DE_PROPUESTA.SUMAR_REPETICION, pesoKg: mejor.pesoKg, repeticiones: mejor.repeticiones + 1 };
}

/** Sin plan previo (primera vez con plan): propone repetir la mejor serie de hoy. */
export function planDesdeSeries(series: readonly Pick<SerieBase, 'pesoKg' | 'repeticiones'>[]): Plan | null {
  const mejor = [...series].sort((a, b) => b.pesoKg - a.pesoKg || b.repeticiones - a.repeticiones)[0];
  return mejor && mejor.pesoKg > 0 ? { pesoKg: mejor.pesoKg, repeticiones: mejor.repeticiones } : null;
}

/** Propuesta cuando no hay plan escrito: doble progresión desde la mejor serie de las dadas (criterio 4). */
export function propuestaSinPlan(
  series: readonly Pick<SerieBase, 'pesoKg' | 'repeticiones'>[],
  rango: RangoDeRepeticiones,
  incrementoKg: number,
): Propuesta | null {
  const base = planDesdeSeries(series);
  return base ? proponerPlan(base, rango, incrementoKg, series) : null;
}

/** Error de un plan escrito (criterio 14). */
export function validarPlan(plan: Plan): string | null {
  if (!Number.isFinite(plan.pesoKg) || plan.pesoKg <= 0) return 'El peso del plan debe ser mayor que 0';
  if (!Number.isInteger(plan.repeticiones) || plan.repeticiones <= 0) return 'Las repeticiones del plan deben ser al menos 1';
  return null;
}

export const NOMBRE_DE_PROPUESTA: Readonly<Record<TipoDePropuesta, string>> = {
  SUBIR_PESO: 'Sube el peso',
  SUMAR_REPETICION: 'Suma una repetición',
  REPETIR_PLAN: 'Repite el plan',
};
