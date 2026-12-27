import { Text, type TextProps } from 'react-native';

import type { FUENTE } from './tokens';

export type VarianteTexto = 'titulo' | 'cifra' | 'cuerpo' | 'secundario' | 'etiqueta';
export type PesoTexto = keyof typeof FUENTE;

const CLASE_PESO: Readonly<Record<PesoTexto, string>> = {
  normal: 'font-normal',
  media: 'font-media',
  semi: 'font-semi',
  negrita: 'font-negrita',
};

const VARIANTES: Readonly<
  Record<VarianteTexto, { readonly clase: string; readonly peso: PesoTexto }>
> = {
  titulo: { clase: 'text-titulo text-tinta', peso: 'negrita' },
  cifra: { clase: 'text-cifra text-tinta', peso: 'negrita' },
  cuerpo: { clase: 'text-cuerpo text-tinta', peso: 'normal' },
  secundario: { clase: 'text-secundario text-tinta-media', peso: 'normal' },
  etiqueta: { clase: 'text-etiqueta text-tinta-suave', peso: 'semi' },
};

type Props = TextProps & {
  readonly variante?: VarianteTexto;
  /** Cambia el peso de la variante. No pongas `font-*` en `className`: chocaría con el de aquí. */
  readonly peso?: PesoTexto;
};

/** Una sola clase `font-*`: con dos, NativeWind no aplica la última escrita. */
export function clasesDeTexto(variante: VarianteTexto, peso?: PesoTexto): string {
  const base = VARIANTES[variante];
  return `${base.clase} ${CLASE_PESO[peso ?? base.peso]}`;
}

export function Texto({ variante = 'cuerpo', peso, className = '', ...resto }: Props) {
  return <Text className={`${clasesDeTexto(variante, peso)} ${className}`} {...resto} />;
}
