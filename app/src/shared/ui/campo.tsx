import { TextInput, View, type TextInputProps } from 'react-native';

import { Texto } from './texto';
import { COLOR } from './tokens';

type Props = Omit<TextInputProps, 'accessibilityLabel' | 'className'> & {
  /** Se ve arriba del campo y es lo que lee TalkBack. */
  readonly etiqueta: string;
  readonly error?: string | null;
};

export function Campo({ etiqueta, error, ...resto }: Props) {
  return (
    <View className="gap-1">
      <Texto variante="etiqueta">{etiqueta}</Texto>
      <TextInput
        accessibilityLabel={etiqueta}
        placeholderTextColor={COLOR['tinta-suave']}
        className={`min-h-[48px] rounded-chip border bg-superficie px-4 font-normal text-cuerpo text-tinta ${error ? 'border-atrasada-texto' : 'border-borde'}`}
        {...resto}
      />
      {error ? (
        <Texto variante="secundario" accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </Texto>
      ) : null}
    </View>
  );
}
