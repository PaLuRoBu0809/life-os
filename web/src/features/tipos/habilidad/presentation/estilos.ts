import type { ColorDeRetencion, Retencion } from '../domain/retencion.ts';

/** Color del nodo por retención (HU-67). Siempre va con texto: el color nunca es la única señal. */
export const CLASE_DE_RETENCION: Readonly<Record<ColorDeRetencion, string>> = {
  VERDE: 'bg-bien',
  AMBAR: 'bg-amber-500',
  ROJO: 'bg-accion',
  GRIS: 'bg-borde',
};

export const COLOR_DE_RETENCION: Readonly<Record<ColorDeRetencion, string>> = {
  VERDE: '#16a34a',
  AMBAR: '#f59e0b',
  ROJO: '#dc2626',
  GRIS: '#9ca3af',
};

export const describirRetencion = (retencion: Retencion): string =>
  retencion.porcentaje === null ? 'Sin repasos' : `Retención ${retencion.porcentaje} % (${retencion.repasos} repasos)`;
