/** "17,5" o "17.5" en número. `null`: vacío o no es un número. */
export function leerNumero(texto: string): number | null {
  const limpio = texto.trim().replace(',', '.');
  return /^\d+(\.\d*)?$/.test(limpio) ? Number(limpio) : null;
}

/** "17,5", como se escribe en un campo: sin puntos de miles y con todos sus decimales. */
export const escribirNumero = (valor: number): string => String(valor).replace('.', ',');

/** Redondea a un decimal, igual hacia los dos lados del cero y sin dejar "−0". */
export const aUnDecimal = (valor: number): number => {
  const redondo = Math.round((Math.abs(valor) + Number.EPSILON) * 10) / 10;
  return redondo === 0 ? 0 : redondo * Math.sign(valor);
};
