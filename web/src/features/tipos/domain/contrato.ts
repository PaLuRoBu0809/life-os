// Contrato TipoDeSeguimiento (ADR 0011, spec 002 criterio 11). TypeScript puro: sin React ni Supabase.
// El formulario de cada tipo se engancha en presentation (spec 003/004), no aquí, para que el dominio
// siga siendo puro y los esquemas se puedan compartir con las Edge Functions.
import type { z } from 'zod';
import type { ClaveTipo, Release } from './claves.ts';

export const ESTADOS_DE_CHECK_IN = { HECHO: 'HECHO', PARCIAL: 'PARCIAL', NO_HECHO: 'NO_HECHO' } as const;
export type EstadoCheckIn = (typeof ESTADOS_DE_CHECK_IN)[keyof typeof ESTADOS_DE_CHECK_IN];

export const NIVELES_DE_CHECK_IN = { RAPIDO: 'RAPIDO', ESTANDAR: 'ESTANDAR', PROFUNDO: 'PROFUNDO' } as const;
export type NivelCheckIn = (typeof NIVELES_DE_CHECK_IN)[keyof typeof NIVELES_DE_CHECK_IN];

/** Lo que el cálculo de un tipo necesita de un check-in (fecha local `AAAA-MM-DD`). */
export interface CheckInDelTipo<Datos> {
  readonly fecha: string;
  readonly estado: EstadoCheckIn;
  readonly energia: number | null;
  readonly esfuerzo: number | null;
  readonly datos: Datos;
}

/** Entrada de los cálculos: check-ins del hábito y su `habito.config` ya validada. */
export interface EntradaDelTipo<Datos, Config> {
  readonly checkIns: readonly CheckInDelTipo<Datos>[];
  readonly config: Config;
}

export interface ValorKpi {
  readonly valor: number | null;
  readonly meta: number | null;
  readonly unidad: string;
}

export interface PreguntaDeReflexion {
  readonly texto: string;
  /** Desde qué nivel de check-in aparece (ADR 0013). */
  readonly nivel: NivelCheckIn;
  /** Condición opcional (p. ej. energía ≤ 2). La IA no inventa preguntas. */
  aplica?(checkIn: Pick<CheckInDelTipo<unknown>, 'energia' | 'estado'>): boolean;
}

export interface Alerta {
  readonly mensaje: string;
  /** Hoy muestra solo la alerta de mayor prioridad (P-12). */
  readonly prioridad: number;
}

export interface ReglaAlerta<Datos, Config> {
  readonly clave: string;
  readonly prioridad: number;
  /** Devuelve el mensaje si la regla se dispara; null si no. Pura. */
  evaluar(entrada: EntradaDelTipo<Datos, Config>): string | null;
}

// Los cálculos se declaran como métodos (no propiedades función) para que cualquier
// TipoDeSeguimiento<Datos, Config> quepa en el registro como TipoDeSeguimiento<unknown, unknown>.
export interface TipoDeSeguimiento<Datos, Config> {
  readonly clave: ClaveTipo;
  readonly nombre: string;
  readonly release: Release;
  /** Valida `check_in.datos`. */
  readonly esquemaDatos: z.ZodType<Datos>;
  /** Valida `habito.config`. */
  readonly esquemaConfig: z.ZodType<Config>;
  calcularKpiPrincipal(entrada: EntradaDelTipo<Datos, Config>): ValorKpi;
  readonly preguntasDeReflexion: readonly PreguntaDeReflexion[];
  readonly reglasDeAlerta: readonly ReglaAlerta<Datos, Config>[];
  /** Contexto para el analista (ADR 0012). */
  readonly manualDelAgente: string;
}

/** Evalúa las reglas y devuelve las que se disparan, de mayor a menor prioridad. */
export function evaluarAlertas<Datos, Config>(
  reglas: readonly ReglaAlerta<Datos, Config>[],
  entrada: EntradaDelTipo<Datos, Config>,
): readonly Alerta[] {
  return reglas
    .flatMap((regla) => {
      const mensaje = regla.evaluar(entrada);
      return mensaje === null ? [] : [{ mensaje, prioridad: regla.prioridad }];
    })
    .sort((a, b) => b.prioridad - a.prioridad);
}
