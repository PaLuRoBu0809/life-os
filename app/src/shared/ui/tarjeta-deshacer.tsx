import { Pressable, Text, View } from 'react-native';

import { SOMBRA } from './tokens';

type Props = {
  /** Lo que ya pasó: "Bloque movido a las 7 pm". */
  readonly texto: string;
  readonly alDeshacer: () => void;
};

/** Aparece después de una acción reversible (DR-06). Quien la muestra decide cuánto dura. */
export function TarjetaDeshacer({ texto, alDeshacer }: Props) {
  return (
    <View
      accessibilityLiveRegion="polite"
      className="flex-row items-center gap-3 rounded-tarjeta bg-tinta py-1 pl-4 pr-2"
      style={{ boxShadow: SOMBRA.barra }}
    >
      <Text className="flex-1 font-media text-secundario text-superficie">{texto}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={alDeshacer}
        className="min-h-[44px] justify-center px-3 active:opacity-70"
      >
        <Text className="font-negrita text-secundario text-superficie underline">Deshacer</Text>
      </Pressable>
    </View>
  );
}
