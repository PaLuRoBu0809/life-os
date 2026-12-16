# Plan 011 — Recordatorios

- Migración `crear_push`: `suscripcion_push` (RLS por usuario), `envio_notificacion` (lectura propia; escribe `service_role`; único por hábito y `fecha_local`), `pg_cron` + `pg_net` y `invocar_recordatorios()`, que lee la URL y la llave de Vault y no hace nada si faltan.
- `supabase/functions/_shared/recordatorios/decidir.ts`: decisión pura (ventana de 2 min, día local, silencio, límite) sin dependencias; Vitest la prueba con vectores desde `web/src/features/recordatorios/domain`.
- Edge Function `recordatorios`: lee con `service_role`, decide, reclama la fila de `envio_notificacion` antes de enviar (evita duplicados), envía con `web-push` y borra suscripciones 404/410. `deno.json` con el mapa de imports; se revisa con `npx deno check`.
- PWA: `sw.ts` muestra la notificación y abre el `url` de la carga; `features/recordatorios` con la tarjeta de Cuenta.
