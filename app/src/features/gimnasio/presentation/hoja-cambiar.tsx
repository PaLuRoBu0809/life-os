import { useState } from 'react';
import { View } from 'react-native';

import { Boton, ChipFiltro, HojaInferior, Opcion } from '@/shared/ui';

import { cambiarLoDeHoy } from '../application/acciones';
import type { CicloDeHoy, Rutina } from '../application/consultas';
import { proximaPosicion, siguientePosicion, type DiaDeCiclo, type Paso } from '../domain/ciclo';
import { verPaso } from './textos';

type Props = {
  readonly ciclo: CicloDeHoy;
  readonly hoy: DiaDeCiclo;
  readonly rutinas: readonly Rutina[];
  readonly alCerrar: () => void;
};

/** HU-GYM-08. Mockup: Gimnasio › GdCambiar. */
export function HojaCambiar({ ciclo: { pasos }, hoy, rutinas, alCerrar }: Props) {
  const [elegida, setElegida] = useState<Paso>(hoy.rutinaId);
  const [como, setComo] = useState<'solo_hoy' | 'desde_aqui'>('solo_hoy');

  const manana = (posicion: Pick<DiaDeCiclo, 'vuelta' | 'orden'>) =>
    verPaso(rutinas, pasos[siguientePosicion(posicion, pasos.length).orden - 1] ?? null).nombre;
  const enElCiclo = proximaPosicion(pasos, hoy, elegida);
  const cambia = elegida !== hoy.rutinaId;
  const confirmar = async () => {
    await cambiarLoDeHoy(elegida, enElCiclo ? como : 'solo_hoy');
    alCerrar();
  };

  return (
    <HojaInferior
      visible
      titulo={`Hoy toca ${verPaso(rutinas, hoy.rutinaId).nombre}. ¿Qué haces?`}
      alCerrar={alCerrar}
    >
      <View className="flex-row flex-wrap gap-2">
        {[...rutinas.map(({ id }) => id), null].map((paso) => (
          <ChipFiltro
            key={paso ?? 'descanso'}
            texto={verPaso(rutinas, paso).nombre}
            activo={paso === elegida}
            alTocar={() => setElegida(paso)}
          />
        ))}
      </View>
      {cambia ? (
        <View accessibilityRole="radiogroup" className="gap-3">
          <Opcion
            titulo="Solo por hoy"
            detalle={`Mañana toca ${manana(hoy)}, como estaba`}
            elegida={como === 'solo_hoy' || !enElCiclo}
            alElegir={() => setComo('solo_hoy')}
          />
          {enElCiclo ? (
            <Opcion
              titulo="Seguir el ciclo desde aquí"
              detalle={`Mañana toca ${manana(enElCiclo)}`}
              elegida={como === 'desde_aqui'}
              alElegir={() => setComo('desde_aqui')}
            />
          ) : null}
        </View>
      ) : null}
      <Boton texto="Confirmar" inactivo={!cambia} alTocar={() => void confirmar()} />
    </HojaInferior>
  );
}
