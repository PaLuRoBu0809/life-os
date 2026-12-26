---
name: notificaciones-push
description: OBSOLETA desde el 2026-12-26, reemplazada por avisos locales en feature-movil (ADR 0018). Solo para leer código de web/. Cómo implementar los recordatorios de Life OS con Web Push, VAPID, service worker, pg_cron y la Edge Function recordatorios, con límite diario y horas de silencio. Úsala al tocar notificaciones, suscripciones o la función recordatorios.
---

> **Obsoleta.** Reemplazada por avisos locales en feature-movil (ADR 0018). No la uses para código nuevo.

# Recordatorios con Web Push

Fuente de verdad: ADR 0005, HU-09, HU-10, RNF-07.

## Claves VAPID

```bash
npx web-push generate-vapid-keys
supabase secrets set VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:...
# La pública va a Vercel como VITE_VAPID_PUBLIC_KEY
```

## En la PWA

1. Tras un toque ("Activar recordatorios"): `Notification.requestPermission()`.
2. `registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })`.
3. Guarda `endpoint`, `p256dh` y `auth` en `suscripcion_push` (upsert por `endpoint`).
4. En `sw.ts`: `push` muestra `showNotification(titulo, { body, data: { url } })`; `notificationclick` enfoca o abre `url`.
5. iPhone: solo con la PWA instalada; si no lo está, muestra la guía de instalación.

## Función `recordatorios` (cada minuto)

```sql
select cron.schedule('recordatorios', '* * * * *', $$
  select net.http_post(
    url := '<SUPABASE_URL>/functions/v1/recordatorios',
    headers := jsonb_build_object('Authorization', 'Bearer ' || '<service_role>')
  );
$$);
```

Guarda la URL y la llave en Supabase Vault en lugar de escribirlas en la migración.

Lógica:
1. Para cada usuario, convierte "ahora" a su `zona_horaria`.
2. Hábitos activos con `hora` en el último minuto local, `dias` incluye el día local, sin `check_in` de hoy.
3. Salta si cae en la franja de silencio o si `envio_notificacion` de hoy ya llegó al límite.
4. Envía con una librería Web Push compatible con Deno; registra el resultado; borra suscripciones con 404/410.

## Pruebas

- Unitarias de la selección (zona horaria, límite, silencio) como funciones puras.
- Manual: Android con la app cerrada y iPhone instalado; anota el resultado en el PR.
