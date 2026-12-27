import Plus from 'lucide-react-native/icons/plus';
import { Pressable } from 'react-native';

import type { Area } from '../areas/areas';
import { COLOR, COLOR_AREA, SOMBRA } from './tokens';

type Props = {
  readonly etiqueta: string;
  readonly alTocar: () => void;
  /** Sin área es el registro rápido de Hoy. */
  readonly area?: Area;
};

export function BotonFlotante({ etiqueta, alTocar, area }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      onPress={alTocar}
      className="h-14 w-14 items-center justify-center rounded-pastilla active:opacity-80"
      style={{
        backgroundColor: area ? COLOR_AREA[area].color : COLOR.tinta,
        boxShadow: SOMBRA.boton,
      }}
    >
      <Plus size={24} color={COLOR.superficie} strokeWidth={2.6} />
    </Pressable>
  );
}
