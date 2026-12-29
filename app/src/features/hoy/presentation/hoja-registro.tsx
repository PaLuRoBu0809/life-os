import { useState } from 'react';

import type { AreaConBloques } from '@/shared/areas/areas';
import type { Tramo } from '@/shared/bloques/bloque';
import { seRegistraEnSuHerramienta, type BloqueDelDia } from '@/shared/bloques/proveedor';
import { Boton, Campo, HojaInferior, Texto } from '@/shared/ui';

import { crearBloque, leerBloque, registrarHecho } from '../application/acciones';
import { ratoReciente } from '../domain/dia';
import { CamposTramo, esValido } from './campos-tramo';
import { ElegirArea } from './elegir-area';

type Props = {
  readonly fecha: string;
  readonly ahora: number;
  readonly areas: readonly AreaConBloques[];
  /** Abre la herramienta de la sección, si ahí se registra. */
  readonly alAbrirBloque: (bloque: BloqueDelDia) => void;
  readonly alCerrar: () => void;
};

/** Registrar algo que se hizo fuera de un bloque (HU-HOY-12). Mockup: Hoy › HdRegistro. */
export function HojaRegistro({ fecha, ahora, areas, alAbrirBloque, alCerrar }: Props) {
  const [area, setArea] = useState<AreaConBloques | null>(null);
  const [titulo, setTitulo] = useState('');
  const [tramo, setTramo] = useState<Tramo>(() => ratoReciente(ahora));

  const conHerramienta = area !== null && seRegistraEnSuHerramienta(area);
  const guardar = async () => {
    if (!area || !esValido(tramo)) return;
    if (conHerramienta) {
      const id = await crearBloque({ fecha, tramo, area, titulo, origen: 'registro_rapido' });
      const bloque = await leerBloque(id);
      alCerrar();
      if (bloque) alAbrirBloque(bloque);
      return;
    }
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
          <Boton texto={conHerramienta ? 'Seguir' : 'Guardar'} alTocar={() => void guardar()} />
        </>
      ) : null}
    </HojaInferior>
  );
}
