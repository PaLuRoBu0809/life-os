import { Pressable, View } from 'react-native';

import { Texto } from './texto';

type Props = {
  readonly etiqueta: string;
  readonly texto: string;
  readonly vacio?: boolean;
  readonly conError?: boolean;
  readonly alTocar: () => void;
};

/** Un campo que no se escribe: al tocarlo abre un selector. */
export function CampoElegir({ etiqueta, texto, vacio = false, conError = false, alTocar }: Props) {
  return (
    <View className="flex-1 gap-1">
      <Texto variante="etiqueta">{etiqueta}</Texto>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${etiqueta}: ${texto}`}
        onPress={alTocar}
        className={`min-h-[48px] justify-center rounded-chip border bg-superficie px-4 active:opacity-80 ${conError ? 'border-atrasada-texto' : 'border-borde'}`}
      >
        <Texto peso="negrita" className={vacio ? 'text-tinta-suave' : ''}>
          {texto}
        </Texto>
      </Pressable>
    </View>
  );
}
