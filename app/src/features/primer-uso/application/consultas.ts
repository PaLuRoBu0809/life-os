import { useAreasActivas } from '@/features/ajustes';
import { useHayCiclo } from '@/features/gimnasio';
import { useFilas } from '@/shared/datos';

import { pasosDe, type Paso, type Recorrido } from '../domain/recorrido';
import { leerRecorrido } from './recorrido-guardado';

export type EstadoDelRecorrido = {
  readonly recorrido: Recorrido;
  /** Los que le tocan según las áreas que activó. */
  readonly pasos: readonly Paso[];
  /** Falso si no hay perfil en el teléfono: con cuenta, puede que aún no haya bajado. */
  readonly hayPerfil: boolean;
};

/** `null` mientras lee el teléfono. */
export function useRecorrido(): EstadoDelRecorrido | null {
  const filas = useFilas<{ primer_uso: string | null }>('select primer_uso from perfil');
  const areas = useAreasActivas();
  const conCiclo = useHayCiclo();
  if (!filas || !areas || conCiclo === null) return null;
  const recorrido = leerRecorrido(filas[0]?.primer_uso);
  return {
    recorrido,
    pasos: pasosDe(recorrido, { activo: areas.includes('gimnasio'), conCiclo }),
    hayPerfil: filas.length > 0,
  };
}
