import { View } from 'react-native';

import { BarraProgreso, Chip, Texto } from '@/shared/ui';

type Props = {
  readonly nombre: string;
  /** De 0 a 1, contra la barra más larga. */
  readonly parte: number;
  readonly color: string;
  readonly texto: string;
  /** Qué mide, para TalkBack. */
  readonly etiqueta: string;
  readonly nota?: string;
  readonly aviso?: string;
};

/** "Pecho ▬▬▬▬ 14". */
export function BarraConValor({ nombre, parte, color, texto, etiqueta, nota, aviso }: Props) {
  return (
    <View className="min-h-[32px] flex-row items-center gap-3">
      <Texto variante="secundario" peso="semi" className="w-24 text-tinta">
        {nombre}
      </Texto>
      <View className="flex-1">
        <BarraProgreso valor={parte} color={color} etiqueta={etiqueta} />
      </View>
      {aviso ? <Chip tono="en_riesgo" texto={aviso} /> : null}
      <View className="min-w-[44px] items-end">
        <Texto variante="secundario" peso="negrita" className="text-tinta">
          {texto}
        </Texto>
        {nota ? <Texto variante="etiqueta">{nota}</Texto> : null}
      </View>
    </View>
  );
}
