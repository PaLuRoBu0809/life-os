import { Pressable, View } from 'react-native';

import type { Icono } from './iconos';
import { COLOR } from './tokens';

type Props = {
  readonly icono: Icono;
  /** Obligatoria: un botón de solo ícono no se entiende sin ella (DR-09). */
  readonly etiqueta: string;
  readonly alTocar: () => void;
  readonly conPendientes?: boolean;
};

export function BotonIcono({ icono: Icono, etiqueta, alTocar, conPendientes = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={conPendientes ? `${etiqueta}, con pendientes` : etiqueta}
      onPress={alTocar}
      className="h-11 w-11 items-center justify-center rounded-pastilla bg-relleno active:opacity-70"
    >
      <Icono size={20} color={COLOR.tinta} strokeWidth={2.2} />
      {conPendientes ? (
        <View className="absolute right-[7px] top-[6px] h-[10px] w-[10px] rounded-pastilla border-2 border-relleno bg-ahora" />
      ) : null}
    </Pressable>
  );
}
