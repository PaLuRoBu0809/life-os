import { View } from 'react-native';

import { formatearHora } from './linea-tiempo-medidas';

const DIAMETRO = 10;
const GROSOR = 2;

type Props = {
  readonly minutos: number;
  /** Distancia en dp desde el inicio de la línea de tiempo. */
  readonly arriba: number;
};

/** Raya roja de la hora actual. No recibe toques: debajo puede haber un bloque. */
export function MarcaAhora({ minutos, arriba }: Props) {
  return (
    <View
      accessible
      accessibilityLabel={`Ahora: ${formatearHora(minutos)}`}
      className="absolute left-[41px] right-0 flex-row items-center"
      style={{ top: arriba - DIAMETRO / 2, height: DIAMETRO, pointerEvents: 'none' }}
    >
      <View className="rounded-pastilla bg-ahora" style={{ width: DIAMETRO, height: DIAMETRO }} />
      <View className="flex-1 bg-ahora" style={{ height: GROSOR }} />
    </View>
  );
}
