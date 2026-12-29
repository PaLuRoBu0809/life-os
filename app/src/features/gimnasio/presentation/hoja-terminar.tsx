import { useState } from 'react';
import { View } from 'react-native';

import { Boton, HojaInferior, Opcion, Texto } from '@/shared/ui';

type Props = {
  readonly rutina: string;
  readonly agregados: readonly string[];
  readonly quitados: readonly string[];
  readonly sinHacer: readonly string[];
  readonly alTerminar: (enLaRutina: boolean) => void;
  readonly alCerrar: () => void;
};

const unir = (nombres: readonly string[]): string =>
  nombres.length < 2
    ? nombres.join('')
    : `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;

/** Lo que falta decidir antes de cerrar (HU-GYM-10.4 y 16.2). Mockup: Gimnasio › GdTerminar. */
export function HojaTerminar(props: Props) {
  const { rutina, agregados, quitados, sinHacer, alTerminar, alCerrar } = props;
  const [enLaRutina, setEnLaRutina] = useState(false);
  const [saltar, setSaltar] = useState(true);
  const cambios = [
    agregados.length > 0 ? `agregaste ${unir(agregados)}` : '',
    quitados.length > 0 ? `quitaste ${unir(quitados)}` : '',
  ].filter(Boolean);

  return (
    <HojaInferior visible titulo={`Antes de cerrar ${rutina}`} alCerrar={alCerrar}>
      {cambios.length > 0 ? (
        <View className="gap-3">
          <Texto>Hoy {cambios.join(' y ')}.</Texto>
          <View accessibilityRole="radiogroup" className="gap-3">
            <Opcion
              titulo="Guardar en la rutina"
              detalle={`${rutina} queda así desde ahora`}
              elegida={enLaRutina}
              alElegir={() => setEnLaRutina(true)}
            />
            <Opcion
              titulo="Solo por hoy"
              detalle={`${rutina} sigue igual`}
              elegida={!enLaRutina}
              alElegir={() => setEnLaRutina(false)}
            />
          </View>
        </View>
      ) : null}
      {sinHacer.length > 0 ? (
        <View className="gap-3">
          <Texto>Quedó sin hacer {unir(sinHacer)}.</Texto>
          <View accessibilityRole="radiogroup" className="gap-3">
            <Opcion
              titulo="Marcar como saltado"
              detalle="Su objetivo queda para la próxima vez"
              elegida={saltar}
              alElegir={() => setSaltar(true)}
            />
            <Opcion
              titulo="Hacerlo ahora"
              detalle="Vuelves a la sesión"
              elegida={!saltar}
              alElegir={() => setSaltar(false)}
            />
          </View>
        </View>
      ) : null}
      <Boton
        texto={saltar ? 'Terminar y ver resumen' : 'Volver a la sesión'}
        alTocar={() => (saltar ? alTerminar(enLaRutina) : alCerrar())}
      />
    </HojaInferior>
  );
}
