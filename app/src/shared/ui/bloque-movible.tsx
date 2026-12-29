import { useEffect } from 'react';
import { View, type DimensionValue } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { BloqueEnLinea, Tramo } from '../bloques/bloque';
import { Bloque } from './bloque';
import {
  ALTO_MINIMO_BLOQUE,
  desplazarTramo,
  estirarTramo,
  minutosADp,
} from './linea-tiempo-medidas';
import { SOMBRA } from './tokens';

/** Menos que esto se confunde con un toque; más, parece que no responde. */
const MS_PARA_TOMAR = 300;

type Props = {
  readonly bloque: BloqueEnLinea;
  readonly ventana: Tramo;
  readonly separacion: number;
  readonly cruzado: boolean;
  readonly izquierda: DimensionValue;
  readonly ancho: DimensionValue;
  readonly aireDerecho: number;
  /** Es el que se está moviendo. */
  readonly tomado: boolean;
  /** Hora puesta desde los campos. Un objeto nuevo cada vez, aunque repita la hora. */
  readonly puesto: Tramo | null;
  /** Hay otro bloque en movimiento: este espera. */
  readonly quieto: boolean;
  readonly alTocar?: (id: string) => void;
  readonly alTomar: (id: string) => void;
  readonly alCambiar: (tramo: Tramo) => void;
};

/**
 * Un bloque que se mantiene presionado para moverlo; ya tomado, se tira de su borde para cambiar cuánto dura
 * (HU-HOY-10). Se mueve en el hilo de la interfaz: React solo se entera en cada paso de 5 minutos.
 */
export function BloqueMovible({
  bloque,
  ventana,
  separacion,
  cruzado,
  izquierda,
  ancho,
  aireDerecho,
  tomado,
  puesto,
  quieto,
  alTocar,
  alTomar,
  alCambiar,
}: Props) {
  const { id, inicio, fin } = bloque;
  const tramo = useSharedValue<Tramo>({ inicio, fin });
  const desde = useSharedValue<Tramo>({ inicio, fin });

  useEffect(() => {
    tramo.set(puesto ?? { inicio, fin });
  }, [tramo, puesto, inicio, fin]);

  const poner = (nuevo: Tramo) => {
    'worklet';
    const actual = tramo.get();
    if (nuevo.inicio === actual.inicio && nuevo.fin === actual.fin) return;
    tramo.set(nuevo);
    scheduleOnRN(alCambiar, nuevo);
  };

  const mover = usePanGesture({
    testID: `mover-${id}`,
    enabled: !quieto,
    activateAfterLongPress: MS_PARA_TOMAR,
    onActivate: () => {
      'worklet';
      desde.set(tramo.get());
      scheduleOnRN(alTomar, id);
    },
    onUpdate: ({ translationY }) => {
      'worklet';
      poner(desplazarTramo(desde.get(), translationY, ventana));
    },
  });
  const estirar = usePanGesture({
    testID: `estirar-${id}`,
    enabled: tomado,
    minDistance: 1,
    onActivate: () => {
      'worklet';
      desde.set(tramo.get());
    },
    onUpdate: ({ translationY }) => {
      'worklet';
      poner(estirarTramo(desde.get(), translationY, ventana));
    },
  });

  const estilo = useAnimatedStyle(() => {
    const actual = tramo.get();
    const alto = Math.max(ALTO_MINIMO_BLOQUE, minutosADp(actual.fin - actual.inicio));
    return {
      height: alto - separacion,
      transform: [{ translateY: minutosADp(actual.inicio - ventana.inicio) }],
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: 0,
          left: izquierda,
          width: ancho,
          paddingRight: aireDerecho,
          zIndex: tomado ? 1 : 0,
        },
        estilo,
      ]}
    >
      <GestureDetector gesture={mover}>
        <View className="flex-1 rounded-chip" style={tomado && { boxShadow: SOMBRA.barra }}>
          <Bloque
            bloque={bloque}
            alto={minutosADp(fin - inicio) - separacion}
            cruzado={cruzado}
            alTocar={alTocar}
            alMover={quieto ? undefined : alTomar}
            style={{ height: '100%' }}
          />
        </View>
      </GestureDetector>
      {tomado ? (
        <GestureDetector gesture={estirar}>
          <View
            importantForAccessibility="no-hide-descendants"
            className="absolute -bottom-[22px] h-[44px] w-20 items-center justify-center self-center"
          >
            <View className="h-[6px] w-10 rounded-pastilla bg-tinta" />
          </View>
        </GestureDetector>
      ) : null}
    </Animated.View>
  );
}
