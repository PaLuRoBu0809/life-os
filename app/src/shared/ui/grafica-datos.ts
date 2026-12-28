import { formatearFechaCorta, type FechaIso } from '../fechas/fecha-corta';

export type PuntoGrafica = { readonly fecha: FechaIso; readonly valor: number };

/** "1.250,5": miles con punto y hasta un decimal con coma. */
export function formatearNumero(valor: number): string {
  const [entero = '0', decimal] = Math.abs(Math.round(valor * 10) / 10)
    .toString()
    .split('.');
  const miles = entero.replace(/\B(?=(\d{3})+$)/g, '.');
  const signo = valor < 0 && (entero !== '0' || decimal) ? '-' : '';
  return `${signo}${miles}${decimal ? `,${decimal}` : ''}`;
}

/** Índices de las fechas que se rotulan: repartidas, siempre con la primera y la última. */
export function indicesConRotulo(cantidad: number, maximo: number): readonly number[] {
  if (cantidad <= 0 || maximo <= 0) return [];
  if (maximo === 1 || cantidad === 1) return [cantidad - 1];
  if (cantidad <= maximo) return Array.from({ length: cantidad }, (_, i) => i);
  const salto = (cantidad - 1) / (maximo - 1);
  return Array.from({ length: maximo }, (_, i) => Math.round(i * salto));
}

const ANCHO_MAXIMO_BARRA = 40;
const PARTE_DEL_PASO = 0.65;

/** Ancho para que las barras no se toquen. `ancho`: distancia en dp entre el centro de la primera y la última. */
export function anchoDeBarra(ancho: number, cantidad: number): number {
  if (cantidad <= 1) return ANCHO_MAXIMO_BARRA;
  const paso = ancho / (cantidad - 1);
  return Math.max(1, Math.min(ANCHO_MAXIMO_BARRA, paso * PARTE_DEL_PASO));
}

/** Lo que lee TalkBack en lugar del dibujo. */
export function resumirGrafica(
  titulo: string,
  unidad: string,
  puntos: readonly PuntoGrafica[],
): string {
  const primero = puntos[0];
  const ultimo = puntos.at(-1);
  if (!primero || !ultimo) return `${titulo}: sin datos`;
  const leer = ({ fecha, valor }: PuntoGrafica) =>
    `${formatearNumero(valor)} ${unidad} el ${formatearFechaCorta(fecha)}`;
  if (puntos.length === 1) return `${titulo}: ${leer(ultimo)}`;
  return `${titulo}: de ${leer(primero)} a ${leer(ultimo)}, ${puntos.length} registros`;
}
