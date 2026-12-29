import type { AreaConBloques } from '@/shared/areas/areas';
import { sumarDias } from '@/shared/fechas/momento';

/** Menos días castigan una mala semana; más días esconden que se dejó (ADR 0010). */
export const DIAS_DE_CONSTANCIA = 28;
const PESO_PARCIAL = 0.5;

type Cuenta = {
  readonly planeados: number;
  readonly hechos: number;
  readonly parciales: number;
};

export type DiaResumido = {
  readonly fecha: string;
  readonly areas: Partial<Readonly<Record<AreaConBloques, Cuenta>>>;
};

/** Desde qué día está en pausa cada área que lo está. */
export type Pausas = Partial<Readonly<Record<AreaConBloques, string>>>;

export type Constancia = {
  readonly planeados: number;
  /** Con medio por cada bloque hecho en parte. */
  readonly cumplidos: number;
  /** En %, sin decimales. `null`: no hubo nada planeado. */
  readonly porcentaje: number | null;
};

/** Los 28 días que se miden. Hoy entra cuando el día se cierra: antes, lo que falta por hacer restaría. */
export function periodoDeConstancia(
  hoy: string,
  hoyCerrado: boolean,
): { readonly desde: string; readonly hasta: string } {
  const hasta = hoyCerrado ? hoy : sumarDias(hoy, -1);
  return { desde: sumarDias(hasta, 1 - DIAS_DE_CONSTANCIA), hasta };
}

/** Bloques cumplidos ÷ planeados, todos con el mismo peso (HU-MET-12, decisiones M7 y A6). */
export function calcularConstancia(
  dias: readonly DiaResumido[],
  pausas: Pausas,
  { desde, hasta }: ReturnType<typeof periodoDeConstancia>,
): Constancia {
  let planeados = 0;
  let cumplidos = 0;
  for (const { fecha, areas } of dias) {
    if (fecha < desde || fecha > hasta) continue;
    for (const [area, cuenta] of Object.entries(areas)) {
      const pausa = pausas[area as AreaConBloques];
      if (pausa !== undefined && fecha >= pausa) continue;
      planeados += cuenta.planeados;
      cumplidos += cuenta.hechos + PESO_PARCIAL * cuenta.parciales;
    }
  }
  const porcentaje = planeados > 0 ? Math.round((cumplidos / planeados) * 100) : null;
  return { planeados, cumplidos, porcentaje };
}
