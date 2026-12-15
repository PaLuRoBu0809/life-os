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

// Recordatorios Web Push (ADR 0005): se implementan en R1.11.
self.addEventListener('push', () => {});
self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();
});
