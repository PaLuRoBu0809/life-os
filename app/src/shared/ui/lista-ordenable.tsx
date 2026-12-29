import GripVertical from 'lucide-react-native/icons/grip-vertical';
import { useLayoutEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { destinoDe } from './orden';
import { COLOR, SOMBRA } from './tokens';

const MS_ACOMODARSE = 150;
const QUIETO = -1;

type Arrastre = {
  readonly alturas: SharedValue<readonly number[]>;
  /** Fila que se arrastra; `QUIETO` si ninguna. */
  readonly fila: SharedValue<number>;
  readonly destino: SharedValue<number>;
  readonly dy: SharedValue<number>;
};

type PropsFila = {
  readonly clave: string;
  readonly indice: number;
  readonly total: number;
  readonly nombre: string;
  readonly arrastre: Arrastre;
  readonly alMover: (desde: number, hasta: number) => void;
  readonly children: ReactNode;
};

function Fila({ clave, indice, total, nombre, arrastre, alMover, children }: PropsFila) {
  const { alturas, fila, destino, dy } = arrastre;

  const arrastrar = usePanGesture({
    testID: `ordenar-${clave}`,
    minDistance: 1,
    onActivate: () => {
      'worklet';
      dy.set(0);
      destino.set(indice);
      fila.set(indice);
    },
    onUpdate: ({ translationY }) => {
      'worklet';
      dy.set(translationY);
      destino.set(destinoDe(alturas.get(), indice, translationY));
    },
    onDeactivate: () => {
      'worklet';
      if (destino.get() === indice) fila.set(QUIETO);
      // Se queda en su sitio hasta que la lista llegue ya ordenada: así no salta.
      else scheduleOnRN(alMover, indice, destino.get());
    },
  });

  const estilo = useAnimatedStyle(() => {
    const tomada = fila.get();
    if (tomada === QUIETO) return { zIndex: 0, transform: [{ translateY: 0 }] };
    if (tomada === indice) return { zIndex: 1, transform: [{ translateY: dy.get() }] };
    const alto = alturas.get()[tomada] ?? 0;
    const hasta = destino.get();
    const baja = indice < tomada && indice >= hasta;
    const sube = indice > tomada && indice <= hasta;
    return {
      zIndex: 0,
      transform: [
        { translateY: withTiming(baja ? alto : sube ? -alto : 0, { duration: MS_ACOMODARSE }) },
      ],
    };
  });
  const sombra = useAnimatedStyle(() => ({ opacity: fila.get() === indice ? 1 : 0 }));

  return (
    <Animated.View
      style={estilo}
      onLayout={({ nativeEvent }) => {
        const { height } = nativeEvent.layout;
        alturas.set((actuales) => {
          'worklet';
          const nuevas = Array.from({ length: total }, (_, i) => actuales[i] ?? 0);
          nuevas[indice] = height;
          return nuevas;
        });
      }}
      className="flex-row items-center bg-superficie"
    >
      <Animated.View
        pointerEvents="none"
        className="absolute bottom-0 left-0 right-0 top-0 rounded-chip bg-superficie"
        style={[{ boxShadow: SOMBRA.barra }, sombra]}
      />
      <GestureDetector gesture={arrastrar}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={`Ordenar ${nombre}`}
          accessibilityValue={{ text: `${indice + 1} de ${total}` }}
          accessibilityActions={[
            { name: 'increment', label: 'Bajar un puesto' },
            { name: 'decrement', label: 'Subir un puesto' },
          ]}
          onAccessibilityAction={({ nativeEvent }) => {
            const hasta = indice + (nativeEvent.actionName === 'increment' ? 1 : -1);
            if (hasta >= 0 && hasta < total) alMover(indice, hasta);
          }}
          className="h-11 w-11 items-center justify-center"
        >
          <GripVertical size={18} color={COLOR.inactivo} strokeWidth={2.2} />
        </View>
      </GestureDetector>
      <View className="flex-1">{children}</View>
    </Animated.View>
  );
}

type Elemento = { readonly clave: string; readonly nombre: string };

type Props<T extends Elemento> = {
  readonly elementos: readonly T[];
  readonly alMover: (desde: number, hasta: number) => void;
  readonly dibujar: (elemento: T, indice: number) => ReactNode;
};

/** Filas que se ordenan arrastrando su agarradera, o con las acciones de TalkBack. */
export function ListaOrdenable<T extends Elemento>({ elementos, alMover, dibujar }: Props<T>) {
  const arrastre: Arrastre = {
    alturas: useSharedValue<readonly number[]>([]),
    fila: useSharedValue(QUIETO),
    destino: useSharedValue(QUIETO),
    dy: useSharedValue(0),
  };
  const { fila } = arrastre;
  const orden = elementos.map(({ clave }) => clave).join();
  useLayoutEffect(() => {
    fila.set(QUIETO);
  }, [fila, orden]);

  return (
    <View>
      {elementos.map((elemento, indice) => (
        <Fila
          key={elemento.clave}
          clave={elemento.clave}
          indice={indice}
          total={elementos.length}
          nombre={elemento.nombre}
          arrastre={arrastre}
          alMover={alMover}
        >
          {dibujar(elemento, indice)}
        </Fila>
      ))}
    </View>
  );
}
