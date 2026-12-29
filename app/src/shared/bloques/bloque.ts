import type { Area } from '../areas/areas';

/** Estados de un bloque (docs/datos.md § Núcleo). */
export const ESTADOS_BLOQUE = [
  'planeado',
  'en_curso',
  'hecho',
  'parcial',
  'sin_cerrar',
  'movido',
  'quitado',
] as const;

export type EstadoBloque = (typeof ESTADOS_BLOQUE)[number];

export const NOMBRE_ESTADO_BLOQUE: Readonly<Record<EstadoBloque, string>> = {
  planeado: 'planeado',
  en_curso: 'en curso',
  hecho: 'hecho',
  parcial: 'hecho en parte',
  sin_cerrar: 'sin cerrar',
  movido: 'movido',
  quitado: 'quitado',
};

/** Un tramo del día, en minutos desde la medianoche. Si cruza la medianoche, `fin` pasa de 1440. */
export type Tramo = { readonly inicio: number; readonly fin: number };

/** Lo que la línea de tiempo necesita para dibujar un bloque. */
export type BloqueEnLinea = Tramo & {
  readonly id: string;
  readonly titulo: string;
  readonly detalle?: string;
  /** `google`: evento leído de Google Calendar, siempre en gris (DR-04). */
  readonly area: Area | 'google';
  readonly estado: EstadoBloque;
  readonly foco?: boolean;
  /** Se puede arrastrar o cambiar de duración. */
  readonly movible?: boolean;
};
