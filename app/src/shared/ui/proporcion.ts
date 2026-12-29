/** Limita una proporción a 0–1 para dibujarla. Lo que no es un número se dibuja vacío. */
export function limitarProporcion(valor: number): number {
  if (Number.isNaN(valor)) return 0;
  return Math.min(1, Math.max(0, valor));
}

export const aPorcentaje = (valor: number): number => Math.round(limitarProporcion(valor) * 100);
