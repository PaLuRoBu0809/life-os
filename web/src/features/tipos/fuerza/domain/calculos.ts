// Cálculos de Fuerza (HU-20, HU-21, HU-50) con contracts/vectores-fuerza.json.
import { redondear } from '../../domain/comunes.ts';

export interface SerieBase {
  readonly pesoKg: number;
  readonly repeticiones: number;
  readonly rir: number | null;
}

export const INCREMENTO_POR_DEFECTO_KG = 2.5;
const DIVISOR_EPLEY = 30;
const RIR_PARA_SUBIR = 3;
const RIR_PARA_SUMAR = 2;

/** Volumen = Σ peso × repeticiones (1 decimal). */
export const calcularVolumen = (series: readonly SerieBase[]): number =>
  redondear(series.reduce((total, serie) => total + serie.pesoKg * serie.repeticiones, 0), 1);

/** 1RM estimado (Epley) = máximo por serie de peso × (1 + reps / 30), 1 decimal. */
export const calcularUnoRm = (series: readonly SerieBase[]): number =>
  redondear(Math.max(0, ...series.map((serie) => serie.pesoKg * (1 + serie.repeticiones / DIVISOR_EPLEY))), 1);

export const TIPOS_DE_SUGERENCIA = { SUBIR_CARGA: 'SUBIR_CARGA', SUMAR_REPETICION: 'SUMAR_REPETICION', REPETIR: 'REPETIR' } as const;
export type TipoDeSugerencia = (typeof TIPOS_DE_SUGERENCIA)[keyof typeof TIPOS_DE_SUGERENCIA];

export interface Sugerencia {
  readonly tipo: TipoDeSugerencia;
  readonly pesoKg: number;
}

/** Sugerencia de apoyo (HU-21) según el RIR de la última serie. Nunca reemplaza el plan escrito. */
export function sugerirCarga(series: readonly SerieBase[], incrementoKg = INCREMENTO_POR_DEFECTO_KG): Sugerencia | null {
  const ultima = series.at(-1);
  if (!ultima) return null;
  const rir = ultima.rir ?? 0;
  if (rir >= RIR_PARA_SUBIR) return { tipo: TIPOS_DE_SUGERENCIA.SUBIR_CARGA, pesoKg: redondear(ultima.pesoKg + incrementoKg, 2) };
  if (rir === RIR_PARA_SUMAR) return { tipo: TIPOS_DE_SUGERENCIA.SUMAR_REPETICION, pesoKg: ultima.pesoKg };
  return { tipo: TIPOS_DE_SUGERENCIA.REPETIR, pesoKg: ultima.pesoKg };
}

export interface CalculoDeEjercicio {
  readonly volumenKg: number;
  readonly unoRmEstimadoKg: number;
  readonly sugerencia: Sugerencia | null;
}

export const calcularSerieDeEjercicio = (series: readonly SerieBase[], incrementoKg = INCREMENTO_POR_DEFECTO_KG): CalculoDeEjercicio => ({
  volumenKg: calcularVolumen(series),
  unoRmEstimadoKg: calcularUnoRm(series),
  sugerencia: sugerirCarga(series, incrementoKg),
});

/** % de cambio frente a la sesión anterior (1 decimal); null sin referencia. */
export const calcularDeltaPct = (antes: number | null, hoy: number): number | null =>
  antes === null || antes === 0 ? null : redondear(((hoy - antes) / antes) * 100, 1);

export const MENSAJE_LINEA_BASE = 'Primera sesión: esta es tu línea base';

/** Error de una serie antes de guardarla (criterio 8). */
export function validarSerie(serie: Pick<SerieBase, 'pesoKg' | 'repeticiones'>): string | null {
  if (!Number.isFinite(serie.pesoKg) || serie.pesoKg < 0) return 'El peso no puede ser negativo';
  if (!Number.isInteger(serie.repeticiones) || serie.repeticiones <= 0) return 'Las repeticiones deben ser al menos 1';
  return null;
}
