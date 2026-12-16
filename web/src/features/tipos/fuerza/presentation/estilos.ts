// Clases y formatos compartidos por las pantallas de Fuerza.
export const claseEtiqueta = 'block text-[13px] font-medium text-tinta-suave';
export const claseCampo = 'min-h-11 w-full rounded-xl border border-borde bg-fondo px-3 text-[16px] text-tinta';
export const claseBotonPrincipal = 'min-h-12 w-full rounded-xl bg-verde px-5 font-semibold text-white disabled:opacity-50';
export const claseBotonSecundario = 'min-h-11 rounded-xl border border-borde bg-superficie px-4 font-medium text-tinta';

/** "62,5" con coma decimal. */
export const kg = (valor: number): string => valor.toLocaleString('es-CO', { maximumFractionDigits: 2 });

export const describirSerie = (serie: { readonly pesoKg: number; readonly repeticiones: number; readonly rir?: number | null }): string =>
  `${kg(serie.pesoKg)} kg × ${serie.repeticiones}${serie.rir === null || serie.rir === undefined ? '' : `, RIR ${serie.rir}`}`;
