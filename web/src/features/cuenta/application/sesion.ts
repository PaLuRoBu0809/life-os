import { create } from 'zustand';
import { escucharCambiosDeSesion, leerSesionGuardada, type Sesion } from '../infrastructure/autenticacion.ts';

export const ESTADOS_DE_SESION = {
  CARGANDO: 'CARGANDO',
  SIN_SESION: 'SIN_SESION',
  CON_SESION: 'CON_SESION',
} as const;

export type EstadoDeSesion =
  | { readonly estado: typeof ESTADOS_DE_SESION.CARGANDO }
  | { readonly estado: typeof ESTADOS_DE_SESION.SIN_SESION }
  | { readonly estado: typeof ESTADOS_DE_SESION.CON_SESION; readonly userId: string };

export const useSesion = create<EstadoDeSesion>(() => ({ estado: ESTADOS_DE_SESION.CARGANDO }));

const aEstado = (sesion: Sesion | null): EstadoDeSesion =>
  sesion
    ? { estado: ESTADOS_DE_SESION.CON_SESION, userId: sesion.user.id }
    : { estado: ESTADOS_DE_SESION.SIN_SESION };

/** Lee la sesión guardada y sigue sus cambios (entrar, salir, renovar token). Devuelve cómo dejar de seguirla. */
export function iniciarSeguimientoDeSesion(): () => void {
  const publicar = (sesion: Sesion | null) => useSesion.setState(aEstado(sesion), true);
  void leerSesionGuardada().then(publicar, () => publicar(null));
  return escucharCambiosDeSesion(publicar);
}
