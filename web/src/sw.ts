/// <reference lib="webworker" />
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';

declare const self: ServiceWorkerGlobalScope;

// Precaché del shell de la app (lo inyecta vite-plugin-pwa en el build).
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// registerType 'autoUpdate': la versión nueva toma el control sin esperar a cerrar pestañas.
self.addEventListener('install', () => {
  void self.skipWaiting();
});
self.addEventListener('activate', (evento) => {
  evento.waitUntil(self.clients.claim());
});

// Recordatorios Web Push (ADR 0005, spec 011). La carga la arma la Edge Function `recordatorios`.
interface CargaDeRecordatorio {
  readonly titulo: string;
  readonly cuerpo: string;
  readonly url: string;
}

function leerCarga(evento: PushEvent): CargaDeRecordatorio {
  try {
    const datos = evento.data?.json() as Partial<CargaDeRecordatorio> | undefined;
    return { titulo: datos?.titulo ?? 'Life OS', cuerpo: datos?.cuerpo ?? 'Tienes un hábito pendiente', url: datos?.url?.startsWith('/') ? datos.url : '/' };
  } catch {
    return { titulo: 'Life OS', cuerpo: 'Tienes un hábito pendiente', url: '/' };
  }
}

self.addEventListener('push', (evento) => {
  const carga = leerCarga(evento);
  evento.waitUntil(
    self.registration.showNotification(carga.titulo, { body: carga.cuerpo, icon: '/pwa-192x192.png', badge: '/pwa-64x64.png', data: { url: carga.url }, tag: carga.url }),
  );
});

// HU-09: tocar la notificación abre directo el check-in de ese hábito (reusa una ventana abierta si hay).
self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();
  const datos = evento.notification.data as { readonly url?: string } | null;
  const destino = new URL(datos?.url ?? '/', self.location.origin).href;
  evento.waitUntil(
    (async () => {
      const ventanas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const abierta = ventanas[0];
      if (abierta) {
        await abierta.focus();
        await abierta.navigate(destino);
        return;
      }
      await self.clients.openWindow(destino);
    })(),
  );
});
