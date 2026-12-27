import type { ReactNode } from 'react';
import { View } from 'react-native';

import { NOMBRE_AREA, type Area } from '../areas/areas';
import { ICONO_AREA } from './iconos';
import { Tarjeta } from './tarjeta';
import { Texto } from './texto';
import { COLOR_AREA } from './tokens';

type Props = {
  readonly area: Area;
  readonly titulo?: string;
  readonly detalle?: string;
  readonly alTocar?: () => void;
  readonly children?: ReactNode;
};

export function TarjetaArea({ area, titulo, detalle, alTocar, children }: Props) {
  const Icono = ICONO_AREA[area];
  const { color, suave } = COLOR_AREA[area];
  return (
    <Tarjeta alTocar={alTocar} className="gap-3">
      <View className="flex-row items-center gap-2">
        <View
          className="h-7 w-7 items-center justify-center rounded-chip"
          style={{ backgroundColor: suave }}
        >
          <Icono size={14} color={color} strokeWidth={2.2} />
        </View>
        <Texto peso="negrita" className="shrink grow">
          {titulo ?? NOMBRE_AREA[area]}
        </Texto>
        {detalle ? <Texto variante="secundario">{detalle}</Texto> : null}
      </View>
      {children}
    </Tarjeta>
  );
}
