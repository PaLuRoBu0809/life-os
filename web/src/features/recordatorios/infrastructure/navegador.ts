// Web Push del navegador (ADR 0005). En iPhone solo funciona con la PWA instalada en el inicio.
import { llaveABytes } from '../domain/preferencias.ts';

export const soportaPush = (): boolean => typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export const permisoActual = (): NotificationPermission => (soportaPush() ? Notification.permission : 'denied');

export async function suscripcionActual(): Promise<PushSubscription | null> {
  if (!soportaPush()) return null;
  const registro = await navigator.serviceWorker.ready;
  return registro.pushManager.getSubscription();
}

/** Pide permiso (tras un toque, como exige iOS) y suscribe este dispositivo. */
export async function suscribir(llavePublica: string): Promise<PushSubscription> {
  const permiso = await Notification.requestPermission();
  if (permiso !== 'granted') throw new Error('PERMISO_DENEGADO');
  const registro = await navigator.serviceWorker.ready;
  const existente = await registro.pushManager.getSubscription();
  return existente ?? registro.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: llaveABytes(llavePublica) });
}

export const describirDispositivo = (): string => navigator.userAgent;
