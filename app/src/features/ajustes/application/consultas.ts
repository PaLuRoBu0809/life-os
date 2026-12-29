import { useFilas, type Fila } from '@/shared/datos';

import type { Perfil } from '../domain/perfil';

/** `null` mientras lee el teléfono. */
export function usePerfil(): Perfil | null {
  const filas = useFilas<Pick<Fila<'perfil'>, 'nombre' | 'zona_horaria'>>(
    'select nombre, zona_horaria from perfil',
  );
  if (!filas) return null;
  return { nombre: filas[0]?.nombre ?? null, zonaHoraria: filas[0]?.zona_horaria ?? null };
}
