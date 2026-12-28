import { Pressable, Text, type ViewStyle } from 'react-native';

import type { Tramo } from '../bloques/bloque';
import { formatearDuracion, formatearTramo } from './linea-tiempo-medidas';
import { TACTIL_MINIMO } from './tokens';

type Props = {
  readonly hueco: Tramo;
  readonly alto: number;
  readonly alTocar?: (hueco: Tramo) => void;
  readonly style?: ViewStyle;
};

/** Tiempo sin bloque. Es una invitación, no un pendiente: no lleva color de alerta. */
export function HuecoLibre({ hueco, alto, alTocar, style }: Props) {
  const margenTactil = Math.max(0, (TACTIL_MINIMO - alto) / 2);
  const duracion = formatearDuracion(hueco.fin - hueco.inicio);
  return (
    <Pressable
      accessibilityRole={alTocar ? 'button' : 'text'}
      accessibilityLabel={`Libre, ${formatearTramo(hueco)}, ${duracion}`}
      disabled={!alTocar}
      onPress={() => alTocar?.(hueco)}
      hitSlop={{ top: margenTactil, bottom: margenTactil }}
      className="justify-center rounded-chip border border-dashed border-inactivo px-3 active:opacity-70"
      style={[{ height: alto }, style]}
    >
      <Text numberOfLines={1} className="font-semi text-etiqueta text-tinta-suave">
        Libre · {duracion}
      </Text>
    </Pressable>
  );
}
