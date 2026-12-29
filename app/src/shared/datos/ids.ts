import { v5 } from 'uuid';

import type { Fila, NombreDeTabla } from './esquema';

/** Dueño de lo que se registra antes de tener cuenta. No es un usuario de Supabase. */
export const SIN_CUENTA = '00000000-0000-4000-8000-000000000000';

export const nuevoId = (): string => globalThis.crypto.randomUUID();

/**
 * Hay un solo día por fecha y una sola configuración por área. Con el id calculado, dos teléfonos sin
 * internet crean la misma fila en vez de dos que chocan al subir.
 */
export const idDeDia = (dueno: string, fecha: string): string => v5(`dia:${fecha}`, dueno);
/** Lo mismo para las demás tablas que tienen una fila por fecha. */
export const idPorFecha = (
  tabla: 'ciclo_dia' | 'fase_gym' | 'medida_cuerpo' | 'resumen_dia',
  dueno: string,
  fecha: string,
): string => v5(`${tabla}:${fecha}`, dueno);
export const idDeArea = (dueno: string, area: string): string => v5(`area_config:${area}`, dueno);
/** Un bloque tiene un solo entreno, y cada ejercicio está una vez en él: dos teléfonos no los duplican. */
export const idDeSesion = (bloqueId: string): string => v5('sesion_gym', bloqueId);
export const idDeEjercicioDeSesion = (sesionId: string, ejercicioId: string): string =>
  v5(`sesion_ejercicio:${ejercicioId}`, sesionId);
export const idDeRecord = (sesionId: string, ejercicioId: string): string =>
  v5(`record:${ejercicioId}`, sesionId);
/** Lo que la app avisa una sola vez, por ejemplo que un ejercicio se estancó. `clave`: qué y cuándo. */
export const idDeAviso = (dueno: string, clave: string): string => v5(`aviso:${clave}`, dueno);
/** El aviso de un recordatorio que no sonó: volver a programar el día no lo repite. */
export const idDeRecordatorio = (dueno: string, fecha: string, id: string): string =>
  v5(`recordatorio:${fecha}:${id}`, dueno);

type FilaSuelta = { readonly id: string } & Readonly<Record<string, unknown>>;

/** El id que tendría una fila si su dueño fuera otro. */
export function idParaDueno(tabla: NombreDeTabla, fila: FilaSuelta, dueno: string): string {
  switch (tabla) {
    case 'perfil':
    case 'config_avisos':
    case 'config_gym':
    case 'ciclo':
      return dueno;
    case 'dia':
      return idDeDia(dueno, String((fila as Partial<Fila<'dia'>>).fecha));
    case 'ciclo_dia':
    case 'fase_gym':
    case 'medida_cuerpo':
    case 'resumen_dia':
      return idPorFecha(tabla, dueno, String(fila.fecha));
    case 'area_config':
      return idDeArea(dueno, String((fila as Partial<Fila<'area_config'>>).area));
    default:
      return fila.id;
  }
}
