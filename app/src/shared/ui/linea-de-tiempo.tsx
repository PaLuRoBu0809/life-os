import { Text, View } from 'react-native';

import type { BloqueEnLinea, Tramo } from '../bloques/bloque';
import { Bloque } from './bloque';
import { BloqueMovible } from './bloque-movible';
import { HuecoLibre } from './hueco-libre';
import {
  ALTO_MINIMO_BLOQUE,
  formatearHora,
  horasVisibles,
  minutosADp,
  posicionDe,
  repartirEnCarriles,
} from './linea-tiempo-medidas';
import { MarcaAhora } from './marca-ahora';
import { TIPOGRAFIA } from './tokens';

/** Aire arriba y abajo para que no se corten la primera y la última hora. */
const MARGEN = TIPOGRAFIA.etiqueta.linea / 2;
/** Separación entre bloques seguidos. */
const SEPARACION = 2;

type Props = {
  /** Parte del día que se dibuja, en minutos desde la medianoche. */
  readonly ventana: Tramo;
  readonly bloques: readonly BloqueEnLinea[];
  readonly huecos?: readonly Tramo[];
  /** Hora actual en minutos. Sin ella no hay marca (otro día). */
  readonly ahora?: number;
  readonly alTocarBloque?: (id: string) => void;
  readonly alTocarHueco?: (hueco: Tramo) => void;
  /** Permite mover los bloques marcados como `movible`. */
  readonly mover?: {
    /** El que se está moviendo. */
    readonly id: string | null;
    /** Hora puesta desde los campos, sin arrastrar. */
    readonly puesto: Tramo | null;
    readonly alTomar: (id: string) => void;
    readonly alCambiar: (tramo: Tramo) => void;
  };
};

/** Un día en vertical. Mientras se mueve un bloque, el resto no responde. */
export function LineaDeTiempo({
  ventana,
  bloques,
  huecos = [],
  ahora,
  alTocarBloque,
  alTocarHueco,
  mover,
}: Props) {
  const moviendo = mover?.id ?? null;
  const alTocar = moviendo ? undefined : alTocarBloque;
  const carriles = repartirEnCarriles(bloques);
  const ahoraVisible = ahora !== undefined && ahora >= ventana.inicio && ahora <= ventana.fin;
  return (
    <View style={{ height: minutosADp(ventana.fin - ventana.inicio) + MARGEN * 2 }}>
      {horasVisibles(ventana).map((hora) => (
        <View
          key={hora}
          importantForAccessibility="no-hide-descendants"
          className="absolute left-0 right-0 flex-row items-center gap-2"
          style={{ top: minutosADp(hora - ventana.inicio) }}
        >
          <Text className="w-[40px] text-right font-media text-etiqueta text-tinta-suave">
            {formatearHora(hora)}
          </Text>
          <View className="h-px flex-1 bg-borde" />
        </View>
      ))}
      <View className="absolute bottom-0 left-[52px] right-1" style={{ top: MARGEN }}>
        {huecos.map((hueco) => {
          const posicion = posicionDe(hueco, ventana, ALTO_MINIMO_BLOQUE);
          if (!posicion) return null;
          return (
            <HuecoLibre
              key={`${hueco.inicio}-${hueco.fin}`}
              hueco={hueco}
              alto={posicion.alto - SEPARACION}
              alTocar={moviendo ? undefined : alTocarHueco}
              style={{ position: 'absolute', top: posicion.arriba, left: 0, right: 0 }}
            />
          );
        })}
        {bloques.map((bloque, indice) => {
          const posicion = posicionDe(bloque, ventana, ALTO_MINIMO_BLOQUE);
          const reparto = carriles[indice];
          if (!posicion || !reparto) return null;
          const { carril, carriles: total } = reparto;
          const izquierda = `${(carril / total) * 100}%` as const;
          const ancho = `${100 / total}%` as const;
          const aireDerecho = carril < total - 1 ? SEPARACION * 2 : 0;
          if (mover && bloque.movible) {
            return (
              <BloqueMovible
                key={bloque.id}
                bloque={bloque}
                ventana={ventana}
                separacion={SEPARACION}
                cruzado={total > 1}
                izquierda={izquierda}
                ancho={ancho}
                aireDerecho={aireDerecho}
                tomado={moviendo === bloque.id}
                quieto={moviendo !== null && moviendo !== bloque.id}
                puesto={moviendo === bloque.id ? mover.puesto : null}
                alTocar={alTocar}
                alTomar={mover.alTomar}
                alCambiar={mover.alCambiar}
              />
            );
          }
          return (
            <View
              key={bloque.id}
              className="absolute"
              style={{
                top: posicion.arriba,
                left: izquierda,
                width: ancho,
                paddingRight: aireDerecho,
              }}
            >
              <Bloque
                bloque={bloque}
                alto={posicion.alto - SEPARACION}
                cruzado={total > 1}
                alTocar={alTocar}
              />
            </View>
          );
        })}
      </View>
      {ahoraVisible ? (
        <MarcaAhora minutos={ahora} arriba={minutosADp(ahora - ventana.inicio) + MARGEN} />
      ) : null}
    </View>
  );
}
