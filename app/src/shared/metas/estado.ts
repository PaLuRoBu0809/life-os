export type EstadoDeAvance = 'a_tiempo' | 'en_riesgo' | 'atrasada';

/** Sugeridos (decisión M1). Se podrán editar en Ajustes (E40). */
export const UMBRALES_DE_META = { aTiempo: 0.9, enRiesgo: 0.7 } as const;

/** Avance real contra el esperado a hoy (HU-MET-02). Los dos de 0 a 1; si aún no se espera nada, va a tiempo. */
export function estadoDeAvance(avance: number, esperado: number): EstadoDeAvance {
  if (esperado <= 0) return 'a_tiempo';
  // Sin esto, 0,63 de 0,7 queda en 0,8999 por los decimales del computador.
  const proporcion = Math.round((avance / esperado) * 1e6) / 1e6;
  if (proporcion >= UMBRALES_DE_META.aTiempo) return 'a_tiempo';
  return proporcion >= UMBRALES_DE_META.enRiesgo ? 'en_riesgo' : 'atrasada';
}
