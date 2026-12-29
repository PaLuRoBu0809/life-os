import { Pressable, View } from 'react-native';

import { COLOR_AREA, Texto } from '@/shared/ui';

import type { VolumenDeCiclo } from '../application/consultas-progreso';
import { escribirVolumen } from './textos';

const ALTO = 76;
const ALTO_MINIMO = 4;

type Props = {
  readonly ciclos: readonly VolumenDeCiclo[];
  readonly elegido: number;
  /** Sin esto, las barras no se tocan una por una. */
  readonly alElegir?: (vuelta: number) => void;
};

/** Una barra por ciclo. La elegida va en color fuerte. Parten de cero. */
export function BarrasDeCiclo({ ciclos, elegido, alElegir }: Props) {
  const maximo = Math.max(1, ...ciclos.map(({ volumen }) => volumen));
  const { color, suave } = COLOR_AREA.proyectos;
  return (
    <View className="flex-row gap-2">
      {ciclos.map(({ ciclo: { vuelta, terminado }, volumen }) => {
        const barra = (
          <>
            <View className="justify-end" style={{ height: ALTO }}>
              <View
                className="rounded-chip"
                style={{
                  height: Math.max(ALTO_MINIMO, (volumen / maximo) * ALTO),
                  backgroundColor: vuelta === elegido ? color : suave,
                }}
              />
            </View>
            <Texto variante="etiqueta" className="text-center">
              C{vuelta}
            </Texto>
          </>
        );
        return alElegir ? (
          <Pressable
            key={vuelta}
            accessibilityRole="button"
            accessibilityState={{ selected: vuelta === elegido }}
            accessibilityLabel={`Ciclo ${vuelta}${terminado ? '' : ', en curso'}: ${escribirVolumen(volumen)}`}
            onPress={() => alElegir(vuelta)}
            className="flex-1 gap-1 active:opacity-70"
          >
            {barra}
          </Pressable>
        ) : (
          <View key={vuelta} className="flex-1 gap-1">
            {barra}
          </View>
        );
      })}
    </View>
  );
}
