// Límite diario y franja de silencio de los recordatorios (HU-10). Puro.
import { z } from 'zod';

export const LIMITE_POR_DEFECTO = 4;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export const esquemaPreferencias = z.object({
  limiteDiario: z.number({ error: 'Escribe un número' }).int('Usa un número entero').min(0, 'Mínimo 0').max(20, 'Máximo 20 al día'),
  silencioDesde: z.string().regex(HORA, 'Usa el formato HH:MM'),
  silencioHasta: z.string().regex(HORA, 'Usa el formato HH:MM'),
});
export type Preferencias = z.infer<typeof esquemaPreferencias>;

/** "22:00:00" → "22:00" (Postgres guarda `time` con segundos). */
export const horaCorta = (hora: string): string => hora.slice(0, 5);

/** Llave VAPID en base64url → bytes, como la pide `pushManager.subscribe`. */
export function llaveABytes(base64url: string): Uint8Array<ArrayBuffer> {
  const relleno = '='.repeat((4 - (base64url.length % 4)) % 4);
  const binario = atob((base64url + relleno).replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = new Uint8Array(new ArrayBuffer(binario.length));
  for (let indice = 0; indice < binario.length; indice += 1) bytes[indice] = binario.charCodeAt(indice);
  return bytes;
}

export const ESTADOS_DE_RECORDATORIOS = {
  NO_SOPORTADO: 'NO_SOPORTADO',
  SIN_CONFIGURAR: 'SIN_CONFIGURAR',
  BLOQUEADO: 'BLOQUEADO',
  INACTIVO: 'INACTIVO',
  ACTIVO: 'ACTIVO',
} as const;
export type EstadoDeRecordatorios = (typeof ESTADOS_DE_RECORDATORIOS)[keyof typeof ESTADOS_DE_RECORDATORIOS];

/** Qué puede hacer la persona en este dispositivo. */
export function estadoDeRecordatorios(entrada: {
  readonly soportaPush: boolean;
  readonly llavePublica: string | undefined;
  readonly permiso: NotificationPermission;
  readonly suscrito: boolean;
}): EstadoDeRecordatorios {
  if (!entrada.soportaPush) return ESTADOS_DE_RECORDATORIOS.NO_SOPORTADO;
  if (!entrada.llavePublica) return ESTADOS_DE_RECORDATORIOS.SIN_CONFIGURAR;
  if (entrada.permiso === 'denied') return ESTADOS_DE_RECORDATORIOS.BLOQUEADO;
  return entrada.suscrito && entrada.permiso === 'granted' ? ESTADOS_DE_RECORDATORIOS.ACTIVO : ESTADOS_DE_RECORDATORIOS.INACTIVO;
}
