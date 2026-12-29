import Check from 'lucide-react-native/icons/check';
import { Pressable, View } from 'react-native';

import { Texto } from './texto';
import { COLOR } from './tokens';

type Props = {
  readonly titulo: string;
  readonly detalle?: string;
  readonly elegida: boolean;
  readonly alElegir: () => void;
};

/** Una respuesta entre varias. El grupo lleva `accessibilityRole="radiogroup"`. */
export function Opcion({ titulo, detalle, elegida, alElegir }: Props) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: elegida }}
      accessibilityLabel={detalle ? `${titulo}. ${detalle}` : titulo}
      onPress={alElegir}
      className={`min-h-[56px] flex-row items-center gap-3 rounded-tarjeta border-2 px-4 py-3 active:opacity-80 ${elegida ? 'border-tinta bg-fondo' : 'border-borde bg-superficie'}`}
    >
      <View className="flex-1">
        <Texto peso="negrita">{titulo}</Texto>
        {detalle ? <Texto variante="secundario">{detalle}</Texto> : null}
      </View>
      <View
        className={`h-6 w-6 items-center justify-center rounded-chip border-2 ${elegida ? 'border-tinta bg-tinta' : 'border-borde'}`}
      >
        {elegida ? <Check size={14} color={COLOR.superficie} strokeWidth={3} /> : null}
      </View>
    </Pressable>
  );
}
