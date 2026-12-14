import { ESTADOS_DE_SESION, useSesion } from '../application/sesion.ts';

/** Solo se usa dentro de CompuertaDeSesion, donde la sesión ya existe. */
export function useUsuarioActual(): string {
  const sesion = useSesion();
  if (sesion.estado !== ESTADOS_DE_SESION.CON_SESION) {
    throw new Error('useUsuarioActual se usó fuera de CompuertaDeSesion');
  }
  return sesion.userId;
}
