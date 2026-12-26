# ADR 0005 — Recordatorios con Web Push y pg_cron

- **Estado:** reemplazada por ADR 0018 (2026-12-26)
- **Fecha:** 2026-12-04
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

Los recordatorios son el núcleo de la app y deben llegar con la app cerrada, con precisión de minutos (HU-09, RNF-07).

## Opciones

1. **Cron de Vercel**: en el plan gratuito solo corre una vez al día y con precisión de una hora ([Vercel](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing)). No sirve.
2. **`pg_cron` de Supabase + Edge Function**: cada minuto; sin costo ni terceros.
3. **Servicio externo (OneSignal)**: otra cuenta, otro SDK y datos fuera.

## Decisión

`pg_cron` ejecuta cada minuto la Edge Function `recordatorios`, que:

1. Busca hábitos cuya hora cayó en el último minuto (zona horaria del usuario) y no tienen check-in hoy.
2. Aplica el límite diario y la franja de silencio del usuario (HU-10).
3. Envía Web Push con claves VAPID a cada suscripción del usuario.
4. Registra cada envío en `envio_notificacion` (para medir RNF-07) y borra las suscripciones que respondan 404 o 410.

## Consecuencias

- Hay que guardar la zona horaria del usuario (`perfil.zona_horaria`).
- iPhone: solo con la PWA instalada en inicio y el permiso pedido tras un toque del usuario.
