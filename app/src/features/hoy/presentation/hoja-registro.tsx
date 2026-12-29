import { useState } from 'react';

import type { AreaConBloques } from '@/shared/areas/areas';
import type { Tramo } from '@/shared/bloques/bloque';
import { Boton, Campo, HojaInferior, Texto } from '@/shared/ui';

import { registrarHecho } from '../application/acciones';
import { ratoReciente } from '../domain/dia';
import { CamposTramo, esValido } from './campos-tramo';
import { ElegirArea } from './elegir-area';

type Props = {
  readonly fecha: string;
  readonly ahora: number;
  readonly areas: readonly AreaConBloques[];
  readonly alCerrar: () => void;
};

/** Registrar algo que se hizo fuera de un bloque (HU-HOY-12). Mockup: Hoy › HdRegistro. */
export function HojaRegistro({ fecha, ahora, areas, alCerrar }: Props) {
  const [area, setArea] = useState<AreaConBloques | null>(null);
  const [titulo, setTitulo] = useState('');
  const [tramo, setTramo] = useState<Tramo>(() => ratoReciente(ahora));

  const guardar = async () => {
    if (!area || !esValido(tramo)) return;
    await registrarHecho({ fecha, tramo, area, titulo });
    alCerrar();
  };

  return (
    <HojaInferior visible titulo="¿Qué hiciste?" alCerrar={alCerrar}>
      <Texto variante="secundario">Queda en la línea de hoy a la hora en que lo hiciste.</Texto>
      <ElegirArea areas={areas} elegida={area} alElegir={setArea} />
      <Texto variante="secundario">Notas: disponible pronto.</Texto>
      {area ? (
        <>
          <Campo
            etiqueta="Cuéntalo en pocas palabras (opcional)"
            value={titulo}
            onChangeText={setTitulo}
            maxLength={120}
          />
          <CamposTramo tramo={tramo} alCambiar={setTramo} />
          <Boton texto="Guardar" alTocar={() => void guardar()} />
        </>
      ) : null}
    </HojaInferior>
  );
}
