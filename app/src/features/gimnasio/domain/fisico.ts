export const FASES = ['volumen', 'definicion', 'mantenimiento'] as const;
export type Fase = (typeof FASES)[number];
export const NOMBRE_FASE: Readonly<Record<Fase, string>> = {
  volumen: 'Volumen',
  definicion: 'Definición',
  mantenimiento: 'Mantenimiento',
};

export const RANGOS = {
  estatura: { minimo: 100, maximo: 230, unidad: 'cm' },
  peso: { minimo: 30, maximo: 300, unidad: 'kg' },
  cintura: { minimo: 40, maximo: 200, unidad: 'cm' },
  cuello: { minimo: 20, maximo: 70, unidad: 'cm' },
} as const;
export type Medida = keyof typeof RANGOS;
export const MEDIDAS = Object.keys(RANGOS) as readonly Medida[];

const enRango = (medida: Medida, valor: number): boolean =>
  valor >= RANGOS[medida].minimo && valor <= RANGOS[medida].maximo;

/** `null`: está bien. "17,5" de estatura casi siempre es 175 con una coma de más. */
export function revisarMedida(medida: Medida, valor: number): string | null {
  if (enRango(medida, valor)) return null;
  const { minimo, maximo, unidad } = RANGOS[medida];
  const parecido = [valor * 10, valor * 100, valor / 10]
    .map((otro) => Math.round(otro * 10) / 10)
    .find((otro) => enRango(medida, otro));
  const pregunta = parecido ? ` ¿Quisiste decir ${String(parecido).replace('.', ',')}?` : '';
  return `Debe estar entre ${minimo} y ${maximo} ${unidad}.${pregunta}`;
}

/**
 * % de grasa con el método de la Marina de EE. UU. para hombres (Hodgdon y Beckett, 1984), con 1 decimal.
 * `null`: faltan medidas o no son coherentes (el cuello no puede medir más que la cintura).
 */
export function calcularGrasa({
  estatura,
  cintura,
  cuello,
}: Readonly<Record<'estatura' | 'cintura' | 'cuello', number | null>>): number | null {
  if (estatura === null || cintura === null || cuello === null || cintura <= cuello) return null;
  const densidad = 1.0324 - 0.19077 * Math.log10(cintura - cuello) + 0.15456 * Math.log10(estatura);
  const grasa = Math.round((495 / densidad - 450) * 10) / 10;
  return grasa > 0 && grasa < 75 ? grasa : null;
}
