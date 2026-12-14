import { z } from 'zod';

export interface Perfil {
  readonly userId: string;
  readonly nombreVisible: string;
  readonly zonaHoraria: string | null;
}

export const LARGO_MAXIMO_NOMBRE = 60;

export const esquemaNombreVisible = z
  .string()
  .trim()
  .min(1, 'Escribe cómo quieres que te llamemos')
  .max(LARGO_MAXIMO_NOMBRE, `Máximo ${LARGO_MAXIMO_NOMBRE} caracteres`);

export const esquemaCorreo = z.string().trim().pipe(z.email('Revisa el correo: parece incompleto'));

/** Primer inicio de sesión con Google: el perfil nace sin zona horaria y la informa el navegador. */
export const necesitaZonaHoraria = (perfil: Perfil): boolean => perfil.zonaHoraria === null;

export const ERRORES_DE_ENLACE = { VENCIDO: 'VENCIDO', CANCELADO: 'CANCELADO', OTRO: 'OTRO' } as const;
export type ErrorDeEnlace = (typeof ERRORES_DE_ENLACE)[keyof typeof ERRORES_DE_ENLACE];

/**
 * Supabase Auth devuelve los errores del enlace mágico y de Google en la URL
 * (`#error=access_denied&error_code=otp_expired`). Devuelve null si no hay error.
 */
export function leerErrorDeRetorno(fragmento: string, consulta: string): ErrorDeEnlace | null {
  const parametros = new URLSearchParams(fragmento.replace(/^#/, ''));
  new URLSearchParams(consulta).forEach((valor, clave) => {
    if (!parametros.has(clave)) parametros.set(clave, valor);
  });
  const error = parametros.get('error');
  if (!error) return null;
  const codigo = parametros.get('error_code');
  if (codigo === 'otp_expired') return ERRORES_DE_ENLACE.VENCIDO;
  if (error === 'access_denied') return ERRORES_DE_ENLACE.CANCELADO;
  return ERRORES_DE_ENLACE.OTRO;
}
