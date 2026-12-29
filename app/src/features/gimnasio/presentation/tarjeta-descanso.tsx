import { Tarjeta, Texto } from '@/shared/ui';

import { useCiclo, useRutinas } from '../application/consultas';
import { textoDeHoy } from './tarjeta-ciclo';

/** En Hoy, el día que el ciclo es Descanso (HU-GYM-07, criterio 4). No es un bloque: no ocupa hora ni cuenta en los 28 días. */
export function TarjetaDescanso() {
  const ciclo = useCiclo();
  const rutinas = useRutinas();
  if (!ciclo?.hoy || !rutinas || ciclo.hoy.rutinaId !== null) return null;
  return (
    <Tarjeta className="gap-1">
      <Texto variante="etiqueta" className="text-gimnasio-texto">
        GIMNASIO
      </Texto>
      <Texto peso="negrita">{textoDeHoy(ciclo, ciclo.hoy, rutinas)}</Texto>
    </Tarjeta>
  );
}
