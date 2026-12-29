import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Texto } from './texto';

type Props = {
  readonly titulo: string;
  readonly descripcion?: string;
  readonly activo: boolean;
  readonly alCambiar: (activo: boolean) => void;
  /** Dibujo a la izquierda. */
  readonly icono?: ReactNode;
};

/** Tarjeta que se prende o apaga tocándola entera. */
export function Interruptor({ titulo, descripcion, activo, alCambiar, icono }: Props) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={descripcion ? `${titulo}. ${descripcion}` : titulo}
      accessibilityState={{ checked: activo }}
      onPress={() => alCambiar(!activo)}
      className="min-h-[62px] flex-row items-center gap-3 rounded-tarjeta bg-superficie p-4 active:opacity-80"
    >
      {icono}
      <View className="flex-1">
        <Texto peso="negrita">{titulo}</Texto>
        {descripcion ? <Texto variante="secundario">{descripcion}</Texto> : null}
      </View>
      <View
        className={`h-7 w-[46px] justify-center rounded-pastilla px-1 ${activo ? 'items-end bg-tinta' : 'items-start bg-inactivo'}`}
      >
        <View className="h-5 w-5 rounded-pastilla bg-superficie" />
      </View>
    </Pressable>
  );
}
