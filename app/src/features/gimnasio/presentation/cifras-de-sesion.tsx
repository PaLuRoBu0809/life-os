import { View } from 'react-native';

import { Tarjeta, Texto } from '@/shared/ui';

import { claseDeResultado, conSigno } from './textos';

type Cifra = { readonly titulo: string; readonly texto: string; readonly clase?: string };

/** "+6%", o "—" si no hay con qué comparar. */
export const cifraDeCambio = (cambio: number | null): Cifra => ({
  titulo: 'vs última',
  texto: cambio === null ? '—' : `${conSigno(cambio, '=')}${cambio === 0 ? '' : ' %'}`,
  clase: cambio === null ? undefined : claseDeResultado(cambio),
});

export function CifrasDeSesion({ cifras }: { readonly cifras: readonly Cifra[] }) {
  return (
    <View className="flex-row gap-2">
      {cifras.map(({ titulo, texto, clase = '' }) => (
        <Tarjeta key={titulo} className="flex-1 gap-1 p-3">
          <Texto variante="etiqueta">{titulo}</Texto>
          <Texto peso="negrita" className={clase}>
            {texto}
          </Texto>
        </Tarjeta>
      ))}
    </View>
  );
}
