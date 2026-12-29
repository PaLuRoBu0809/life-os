import { View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';

import type { Tramo } from '@/shared/bloques/bloque';
import { formatearMinuto } from '@/shared/fechas/hora';
import { Boton, formatearDuracion, SOMBRA, Texto } from '@/shared/ui';

import { CamposTramo, esValido } from './campos-tramo';

type Props = {
  readonly titulo: string;
  readonly tramo: Tramo;
  readonly alCambiar: (tramo: Tramo) => void;
  readonly alPasar: () => void;
  readonly alTerminar: () => void;
};

/** Mientras se mueve un bloque (HU-HOY-10). Mockup: Hoy › HdMover. */
export function PanelMover({ titulo, tramo, alCambiar, alPasar, alTerminar }: Props) {
  return (
    <Animated.View
      entering={FadeInDown.duration(200).reduceMotion(ReduceMotion.System)}
      className="gap-3 rounded-t-hoja bg-superficie px-5 pb-3 pt-4"
      style={{ boxShadow: SOMBRA.barra }}
    >
      <View>
        <Texto peso="negrita" numberOfLines={1} accessibilityRole="header">
          {titulo}
        </Texto>
        <Texto variante="secundario">
          {formatearMinuto(tramo.inicio)} a {formatearMinuto(tramo.fin)}
          {esValido(tramo) ? ` · ${formatearDuracion(tramo.fin - tramo.inicio)}` : ''}
        </Texto>
      </View>
      <CamposTramo tramo={tramo} alCambiar={alCambiar} />
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Boton tipo="secundario" texto="Pasar a otro día" alTocar={alPasar} />
        </View>
        <View className="flex-1">
          <Boton texto="Listo" alTocar={alTerminar} />
        </View>
      </View>
    </Animated.View>
  );
}
