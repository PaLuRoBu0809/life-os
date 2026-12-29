import { useState } from 'react';

import type { AreaConBloques } from '@/shared/areas/areas';
import type { Tramo } from '@/shared/bloques/bloque';
import { formatearMinuto } from '@/shared/fechas/hora';
import { Boton, Campo, HojaInferior, Texto } from '@/shared/ui';

import { crearBloque } from '../application/acciones';
import { CamposTramo, esValido } from './campos-tramo';
import { ElegirArea } from './elegir-area';

const DURACION_SUGERIDA = 60;

type Props = {
  readonly fecha: string;
  readonly hueco: Tramo;
  /** Las que usa la persona. Si no activó ninguna, se ofrecen todas. */
  readonly areas: readonly AreaConBloques[];
  readonly alCerrar: () => void;
};

/** Crear un bloque en un hueco o dejarlo libre (HU-HOY-09). Mockup: Hoy › HdLibre. */
export function HojaHueco({ fecha, hueco, areas, alCerrar }: Props) {
  const [area, setArea] = useState<AreaConBloques | null>(null);
  const [titulo, setTitulo] = useState('');
  const [tramo, setTramo] = useState<Tramo>({
    inicio: hueco.inicio,
    fin: Math.min(hueco.fin, hueco.inicio + DURACION_SUGERIDA),
  });

  const crear = async () => {
    if (!area || !esValido(tramo)) return;
    await crearBloque({ fecha, tramo, area, titulo });
    alCerrar();
  };

  return (
    <HojaInferior visible titulo="¿Qué hacemos con este hueco?" alCerrar={alCerrar}>
      <Texto variante="secundario">
        Libre de {formatearMinuto(hueco.inicio)} a {formatearMinuto(hueco.fin)}
      </Texto>
      <ElegirArea areas={areas} elegida={area} alElegir={setArea} />
      {area ? (
        <>
          <Campo
            etiqueta="¿Qué vas a hacer? (opcional)"
            value={titulo}
            onChangeText={setTitulo}
            maxLength={120}
          />
          <CamposTramo tramo={tramo} alCambiar={setTramo} />
          <Boton texto="Crear bloque" alTocar={() => void crear()} />
        </>
      ) : null}
      <Boton tipo="secundario" texto="Dejarlo libre" alTocar={alCerrar} />
    </HojaInferior>
  );
}
