import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { NOMBRE_AREA } from '@/shared/areas/areas';
import { tituloDe, type BloqueDelDia } from '@/shared/bloques/proveedor';
import { formatearMinuto } from '@/shared/fechas/hora';
import { COLOR_AREA, formatearDuracion, Texto } from '@/shared/ui';

type Props = {
  readonly bloque: BloqueDelDia;
  readonly etiqueta: string;
  readonly alTocar: () => void;
  readonly children?: ReactNode;
};

export function FilaDePlan({ bloque, etiqueta, alTocar, children }: Props) {
  const detalle = `${NOMBRE_AREA[bloque.area]} · ${formatearDuracion(bloque.fin - bloque.inicio)}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${formatearMinuto(bloque.inicio)}, ${tituloDe(bloque)}, ${detalle}. ${etiqueta}`}
      onPress={alTocar}
      className="min-h-[56px] flex-row items-center gap-3 py-2 active:opacity-70"
    >
      <Texto variante="secundario" peso="negrita" className="w-[68px] text-tinta">
        {formatearMinuto(bloque.inicio)}
      </Texto>
      <View
        className="w-1 self-stretch rounded-pastilla"
        style={{ backgroundColor: COLOR_AREA[bloque.area].color }}
      />
      <View className="flex-1">
        <Texto peso="negrita" numberOfLines={1}>
          {tituloDe(bloque)}
        </Texto>
        <Texto variante="secundario">{detalle}</Texto>
      </View>
      {children}
    </Pressable>
  );
}
