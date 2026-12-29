/** "17,5" o "17.5" en número. `null`: vacío o no es un número. */
export function leerNumero(texto: string): number | null {
  const limpio = texto.trim().replace(',', '.');
  return /^\d+(\.\d*)?$/.test(limpio) ? Number(limpio) : null;
}

/** "17,5", como se escribe en un campo: sin puntos de miles y con todos sus decimales. */
export const escribirNumero = (valor: number): string => String(valor).replace('.', ',');
