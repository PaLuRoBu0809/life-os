// Retención por habilidad (HU-67; ADR 0020): % de aciertos en los repasos FSRS de los últimos 28 días. Puro.
import { estaEntre, sumarDias } from '@/shared/fechas.ts';
import { redondear } from '../../domain/comunes.ts';

export const DIAS_DE_RETENCION = 28;
export const UMBRALES_DE_RETENCION = { VERDE: 80, AMBAR: 50 } as const;

export const COLORES_DE_RETENCION = { VERDE: 'VERDE', AMBAR: 'AMBAR', ROJO: 'ROJO', GRIS: 'GRIS' } as const;
export type ColorDeRetencion = (typeof COLORES_DE_RETENCION)[keyof typeof COLORES_DE_RETENCION];

export interface RepasoRespondido {
  /** Fecha local del repaso `AAAA-MM-DD`. */
  readonly fecha: string;
  readonly acierto: boolean;
}

export interface Retencion {
  readonly repasos: number;
  /** % entero; null sin repasos. */
  readonly porcentaje: number | null;
  readonly color: ColorDeRetencion;
}

export function colorDeRetencion(porcentaje: number | null): ColorDeRetencion {
  if (porcentaje === null) return COLORES_DE_RETENCION.GRIS;
  if (porcentaje >= UMBRALES_DE_RETENCION.VERDE) return COLORES_DE_RETENCION.VERDE;
  if (porcentaje >= UMBRALES_DE_RETENCION.AMBAR) return COLORES_DE_RETENCION.AMBAR;
  return COLORES_DE_RETENCION.ROJO;
}

export function calcularRetencion(repasos: readonly RepasoRespondido[], hoy: string): Retencion {
  const recientes = repasos.filter((repaso) => estaEntre(repaso.fecha, sumarDias(hoy, -(DIAS_DE_RETENCION - 1)), hoy));
  const porcentaje = recientes.length === 0 ? null : redondear((recientes.filter((repaso) => repaso.acierto).length / recientes.length) * 100);
  return { repasos: recientes.length, porcentaje, color: colorDeRetencion(porcentaje) };
}

export const SIN_RETENCION: Retencion = { repasos: 0, porcentaje: null, color: COLORES_DE_RETENCION.GRIS };
