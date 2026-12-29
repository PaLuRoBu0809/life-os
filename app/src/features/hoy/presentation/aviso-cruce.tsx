import CircleAlert from 'lucide-react-native/icons/circle-alert';
import { View } from 'react-native';

import type { Tramo } from '@/shared/bloques/bloque';
import { formatearMinuto } from '@/shared/fechas/hora';
import { Boton, COLOR_ESTADO, Texto } from '@/shared/ui';

type Props = {
  readonly titulos: readonly [string, string];
  /** `null`: nada que proponer, solo se avisa. */
  readonly propuesta: { readonly titulo: string; readonly a: Tramo } | null;
  readonly alMover: () => void;
  readonly alDejar: () => void;
};

/** La app avisa y propone; nunca mueve nada sola (HU-HOY-11). Mockup: Hoy › HdConflicto. */
export function AvisoCruce({ titulos, propuesta, alMover, alDejar }: Props) {
  const hora = propuesta && formatearMinuto(propuesta.a.inicio);
  return (
    <View
      className="gap-3 rounded-tarjeta p-4"
      style={{ backgroundColor: COLOR_ESTADO.en_riesgo.suave }}
    >
      <View className="flex-row gap-3">
        <CircleAlert size={20} color={COLOR_ESTADO.en_riesgo.texto} strokeWidth={2.2} />
        <View className="flex-1">
          <Texto peso="negrita">Se cruzan 2 bloques</Texto>
          <Texto variante="secundario">
            «{titulos[0]}» y «{titulos[1]}».{' '}
            {propuesta
              ? `«${propuesta.titulo}» cabe a las ${hora}.`
              : 'No hay otro hueco hoy para moverlos.'}
          </Texto>
        </View>
      </View>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Boton tipo="secundario" texto="Dejar así" alTocar={alDejar} />
        </View>
        {propuesta ? (
          <View className="flex-1">
            <Boton texto={`Mover a ${hora}`} alTocar={alMover} />
          </View>
        ) : null}
      </View>
    </View>
  );
}
