import { View } from 'react-native';

import { useSegundosDesde } from '@/shared/fechas/usar-segundos';
import { COLOR_AREA, Texto } from '@/shared/ui';

import { formatearDescanso } from '../domain/ejercicio';
import { DESCANSO_MAXIMO } from '../domain/sesion';

/** Dónde queda la marca del objetivo en la barra: deja lugar para ver cuánto se pasó. */
const PARTE_DEL_OBJETIVO = 0.85;

type Props = { readonly desde: string; readonly objetivo: number };

/** Cuenta hacia arriba desde la última serie (HU-GYM-13). Mockup: Gimnasio › GdRegistro. */
export function Descansando({ desde, objetivo }: Props) {
  const segundos = useSegundosDesde(desde);
  if (segundos > DESCANSO_MAXIMO) return null;
  const avance = Math.min(1, (segundos / objetivo) * PARTE_DEL_OBJETIVO);
  return (
    <View
      accessible
      accessibilityLabel={`Descansando ${formatearDescanso(segundos)}, objetivo ${formatearDescanso(objetivo)}`}
      className="gap-1 rounded-tarjeta bg-tinta p-4"
    >
      <View className="flex-row justify-between">
        <Texto variante="secundario" className="text-borde">
          {segundos >= objetivo ? 'Descanso cumplido' : 'Descansando'}
        </Texto>
        <Texto variante="secundario" className="text-borde">
          objetivo {formatearDescanso(objetivo)}
        </Texto>
      </View>
      <View className="flex-row items-center gap-3">
        <Texto variante="titulo" className="min-w-[64px] text-superficie">
          {formatearDescanso(segundos)}
        </Texto>
        <View className="h-4 flex-1 justify-center">
          <View className="h-2 overflow-hidden rounded-pastilla bg-tinta-media">
            <View
              className="h-2 rounded-pastilla"
              style={{ width: `${avance * 100}%`, backgroundColor: COLOR_AREA.gimnasio.color }}
            />
          </View>
          <View
            className="absolute h-4 w-[2px] bg-superficie"
            style={{ left: `${PARTE_DEL_OBJETIVO * 100}%` }}
          />
        </View>
      </View>
    </View>
  );
}
