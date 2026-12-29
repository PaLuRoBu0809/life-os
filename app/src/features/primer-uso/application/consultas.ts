import { useFilas } from '@/shared/datos';

import type { Recorrido } from '../domain/recorrido';
import { leerRecorrido } from './recorrido-guardado';

export type EstadoDelRecorrido = {
  readonly recorrido: Recorrido;
  /** Falso si no hay perfil en el teléfono: con cuenta, puede que aún no haya bajado. */
  readonly hayPerfil: boolean;
};

/** `null` mientras lee el teléfono. */
export function useRecorrido(): EstadoDelRecorrido | null {
  const filas = useFilas<{ primer_uso: string | null }>('select primer_uso from perfil');
  return filas && { recorrido: leerRecorrido(filas[0]?.primer_uso), hayPerfil: filas.length > 0 };
}
