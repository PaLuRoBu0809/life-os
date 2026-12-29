import { escribirNumero } from '@/shared/numeros/numero';
import { Interruptor, Texto } from '@/shared/ui';

import type { MetaMedida } from '../application/consultas-progreso';
import { incluirEnTotal } from '../application/metas';

/** Qué ejercicios con meta suman al total de fuerza (HU-GYM-19, criterio 6). */
export function ElegirTotal({ metas }: { readonly metas: readonly MetaMedida[] }) {
  return (
    <>
      {metas.map(({ id, nombre, actual, enTotal }) => (
        <Interruptor
          key={id}
          titulo={nombre ?? ''}
          descripcion={actual === null ? 'Sin 1RM todavía' : `1RM ${escribirNumero(actual)} kg`}
          activo={enTotal}
          alCambiar={(incluir) => void incluirEnTotal(id, incluir)}
        />
      ))}
      <Texto variante="secundario">El total suma el 1RM de los que estén prendidos.</Texto>
    </>
  );
}
