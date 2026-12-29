import { View } from 'react-native';

import { Boton, HojaInferior, Texto } from '@/shared/ui';

import { borrarSerie, corregirSerie } from '../application/sesion';
import type { Ejercicio } from '../domain/ejercicio';
import type { SerieHecha } from '../domain/sesion';
import { CamposDeMarca, useCamposDeMarca } from './campos-marca';

type Props = {
  readonly bloqueId: string;
  readonly ejercicio: Ejercicio;
  readonly numero: number;
  readonly serie: SerieHecha;
  readonly alCerrar: () => void;
};

/** Corregir o borrar una serie (HU-GYM-11, criterio 5). Mockup: Gimnasio › GdEditarSerie. */
export function HojaSerie({ bloqueId, ejercicio, numero, serie, alCerrar }: Props) {
  const { marca, campos } = useCamposDeMarca(serie);
  return (
    <HojaInferior visible titulo={`Serie ${numero} · ${ejercicio.nombre}`} alCerrar={alCerrar}>
      <CamposDeMarca campos={campos} incremento={ejercicio.incremento} />
      <Texto variante="secundario">
        Al guardar se recalculan el 1RM, el volumen y la diferencia con el objetivo.
      </Texto>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Boton
            tipo="contorno"
            texto="Borrar serie"
            alTocar={() => void borrarSerie(bloqueId, serie.id).then(alCerrar)}
          />
        </View>
        <View className="flex-1">
          <Boton
            texto="Guardar"
            inactivo={!marca}
            alTocar={() => marca && void corregirSerie(serie.id, marca).then(alCerrar)}
          />
        </View>
      </View>
    </HojaInferior>
  );
}
