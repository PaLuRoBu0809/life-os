import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fechaLocal } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';
import { Boton, CampoElegir, Encabezado, HojaInferior, Texto } from '@/shared/ui';

import { guardarCiclo } from '../application/acciones';
import { useCiclo, useRutinas, type CicloDeHoy, type Rutina } from '../application/consultas';
import { EditorDeCiclo, enEdicion, type PasoEnEdicion } from './editor-de-ciclo';
import { ElegirPaso } from './elegir-paso';
import { plural, verPaso } from './textos';

type PropsEdicion = {
  readonly ciclo: CicloDeHoy;
  readonly rutinas: readonly Rutina[];
  readonly alVolver: () => void;
};

function Edicion({ ciclo, rutinas, alVolver }: PropsEdicion) {
  const hoy = fechaLocal(useAhora());
  const [pasos, setPasos] = useState<readonly PasoEnEdicion[]>(() => ciclo.pasos.map(enEdicion));
  /** Se recuerda el paso y no su número: al reordenar, hoy sigue tocando lo mismo. */
  const [empieza, setEmpieza] = useState(pasos[(ciclo.hoy?.orden ?? 1) - 1]?.clave ?? null);
  const [eligiendo, setEligiendo] = useState(false);

  // Si se quitó el paso de hoy, se propone el primero.
  const orden = Math.max(1, pasos.findIndex(({ clave }) => clave === empieza) + 1);
  const actual = pasos[orden - 1];
  const soloPasos = pasos.map(({ paso }) => paso);
  const guardar = async () => {
    await guardarCiclo({ pasos: soloPasos, empiezaEn: orden });
    alVolver();
  };

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-4 p-4">
        <Encabezado titulo="Tu ciclo" alVolver={alVolver}>
          <Texto peso="negrita" className="self-center" accessibilityLiveRegion="polite">
            {plural(pasos.length, 'día')}
          </Texto>
        </Encabezado>
        <Texto className="text-tinta-media">
          Se repite solo. La misma rutina puede ir varias veces.
        </Texto>
        <EditorDeCiclo rutinas={rutinas} pasos={pasos} alCambiar={setPasos} />
        {actual ? (
          <View className="flex-row">
            <CampoElegir
              etiqueta="Hoy empieza en"
              texto={`Paso ${orden} · ${verPaso(rutinas, actual.paso).nombre}`}
              alTocar={() => setEligiendo(true)}
            />
          </View>
        ) : null}
      </ScrollView>
      <View className="p-4">
        <Boton texto="Guardar ciclo" inactivo={pasos.length === 0} alTocar={() => void guardar()} />
      </View>
      <HojaInferior
        visible={eligiendo}
        titulo="¿Qué te toca hoy?"
        alCerrar={() => setEligiendo(false)}
      >
        <ElegirPaso
          rutinas={rutinas}
          pasos={soloPasos}
          elegido={orden}
          hoy={hoy}
          alElegir={(nuevo) => setEmpieza(pasos[nuevo - 1]?.clave ?? null)}
        />
        <Boton texto="Listo" alTocar={() => setEligiendo(false)} />
      </HojaInferior>
    </SafeAreaView>
  );
}

/** HU-GYM-06. Mockup: Gimnasio › GdCiclo. */
export function PantallaCiclo({ alVolver }: { readonly alVolver: () => void }) {
  const ciclo = useCiclo();
  const rutinas = useRutinas();
  if (!ciclo || !rutinas) return null;
  return <Edicion ciclo={ciclo} rutinas={rutinas} alVolver={alVolver} />;
}
