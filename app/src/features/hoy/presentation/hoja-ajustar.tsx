import { useState } from 'react';

import type { Tramo } from '@/shared/bloques/bloque';
import { tituloDe, type BloqueDelDia } from '@/shared/bloques/proveedor';
import { Boton, HojaInferior } from '@/shared/ui';

import { moverBloque, pasarAOtroDia, quitarBloque } from '../application/acciones';
import { CamposTramo, esValido } from './campos-tramo';
import { HojaOtroDia } from './hoja-otro-dia';

type Props = {
  readonly bloque: BloqueDelDia;
  /** Una sección se encarga de quitarlo: `true` si lo hizo. */
  readonly alQuitar?: (bloque: BloqueDelDia) => boolean;
  readonly alCerrar: () => void;
};

/** Mover, acortar o quitar un bloque fuera de la línea de tiempo (HU-HOY-03). */
export function HojaAjustar({ bloque, alQuitar, alCerrar }: Props) {
  const [tramo, setTramo] = useState<Tramo>({ inicio: bloque.inicio, fin: bloque.fin });
  const [otroDia, setOtroDia] = useState(false);

  if (otroDia) {
    return (
      <HojaOtroDia
        titulo={tituloDe(bloque)}
        fecha={bloque.fecha}
        tramo={esValido(tramo) ? tramo : bloque}
        alPasar={(fecha, elegido) => void pasarAOtroDia(bloque.id, fecha, elegido).then(alCerrar)}
        alQuitar={() => {
          if (alQuitar?.(bloque)) alCerrar();
          else void quitarBloque(bloque.id).then(alCerrar);
        }}
        alCerrar={alCerrar}
      />
    );
  }
  return (
    <HojaInferior visible titulo={tituloDe(bloque)} alCerrar={alCerrar}>
      <CamposTramo tramo={tramo} alCambiar={setTramo} />
      <Boton
        texto="Guardar"
        alTocar={() => {
          if (esValido(tramo)) void moverBloque(bloque.id, tramo).then(alCerrar);
        }}
      />
      <Boton tipo="secundario" texto="Pasar a otro día o quitar" alTocar={() => setOtroDia(true)} />
    </HojaInferior>
  );
}
