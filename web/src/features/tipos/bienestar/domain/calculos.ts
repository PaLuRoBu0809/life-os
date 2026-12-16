// Cálculos de Bienestar (HU-70; vectores-bienestar.json). Puros. Datos de salud: el código solo resume,
// nunca diagnostica.
import { redondear } from '../../domain/comunes.ts';

/** Mínimo de pares para mostrar una relación (HU-70). Con menos: "Aún no hay datos suficientes". */
export const MINIMO_DE_PARES = 8;

export const FUERZAS_DE_RELACION = { DEBIL: 'DEBIL', MODERADA: 'MODERADA', FUERTE: 'FUERTE' } as const;
export type FuerzaDeRelacion = (typeof FUERZAS_DE_RELACION)[keyof typeof FUERZAS_DE_RELACION];

export interface Relacion {
  /** Correlación de Pearson con 2 decimales, de −1 a 1. */
  readonly r: number;
  readonly pares: number;
  readonly fuerza: FuerzaDeRelacion;
}

/** Promedio con 1 decimal; null si no hay valores. */
export function promedio(valores: readonly number[]): number | null {
  if (valores.length === 0) return null;
  return redondear(valores.reduce((total, valor) => total + valor, 0) / valores.length, 1);
}

const fuerzaDe = (r: number): FuerzaDeRelacion => {
  const absoluto = Math.abs(r);
  if (absoluto >= 0.6) return FUERZAS_DE_RELACION.FUERTE;
  if (absoluto >= 0.3) return FUERZAS_DE_RELACION.MODERADA;
  return FUERZAS_DE_RELACION.DEBIL;
};

/** Correlación de Pearson entre x e y; null con menos de 8 pares o si una serie no varía. */
export function calcularRelacion(pares: readonly (readonly [number, number])[]): Relacion | null {
  if (pares.length < MINIMO_DE_PARES) return null;
  const n = pares.length;
  const mediaX = pares.reduce((total, [x]) => total + x, 0) / n;
  const mediaY = pares.reduce((total, [, y]) => total + y, 0) / n;
  let covarianza = 0;
  let varianzaX = 0;
  let varianzaY = 0;
  for (const [x, y] of pares) {
    covarianza += (x - mediaX) * (y - mediaY);
    varianzaX += (x - mediaX) ** 2;
    varianzaY += (y - mediaY) ** 2;
  }
  if (varianzaX === 0 || varianzaY === 0) return null;
  const r = redondear(covarianza / Math.sqrt(varianzaX * varianzaY), 2);
  return { r, pares: n, fuerza: fuerzaDe(r) };
}

/** Las últimas `cuantas` noches con sueño registrado están todas por debajo de `umbral` horas. */
export function suenoCortoSeguido(horas: readonly number[], cuantas: number, umbral: number): boolean {
  const ultimas = horas.slice(-cuantas);
  return ultimas.length === cuantas && ultimas.every((valor) => valor < umbral);
}
