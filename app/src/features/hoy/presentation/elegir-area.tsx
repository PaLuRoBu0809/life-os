import { Pressable, View } from 'react-native';

import { AREAS_CON_BLOQUES, NOMBRE_AREA, type AreaConBloques } from '@/shared/areas/areas';
import { COLOR_AREA, ICONO_AREA, Texto } from '@/shared/ui';

type Props = {
  /** Las que usa la persona. Si no activó ninguna, se ofrecen todas. */
  readonly areas: readonly AreaConBloques[];
  readonly elegida: AreaConBloques | null;
  readonly alElegir: (area: AreaConBloques) => void;
};

export function ElegirArea({ areas, elegida, alElegir }: Props) {
  return (
    <View className="flex-row gap-2">
      {(areas.length > 0 ? areas : AREAS_CON_BLOQUES).map((opcion) => {
        const Icono = ICONO_AREA[opcion];
        const activa = opcion === elegida;
        return (
          <Pressable
            key={opcion}
            accessibilityRole="button"
            accessibilityState={{ selected: activa }}
            onPress={() => alElegir(opcion)}
            className={`min-h-[64px] flex-1 items-center justify-center gap-1 rounded-tarjeta border ${activa ? 'border-tinta' : 'border-fondo'} bg-fondo active:opacity-80`}
          >
            <Icono size={20} color={COLOR_AREA[opcion].texto} strokeWidth={2.2} />
            <Texto variante="etiqueta" numberOfLines={1}>
              {NOMBRE_AREA[opcion]}
            </Texto>
          </Pressable>
        );
      })}
    </View>
  );
}
