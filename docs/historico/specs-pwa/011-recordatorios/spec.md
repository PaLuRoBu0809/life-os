# Spec 011 — Recordatorios push

- **Historias:** HU-09, HU-10 (`docs/requisitos/RF-HAB.md`) · **RNF:** RNF-07
- **ADR:** 0005 (Web Push + pg_cron) · **Decisión:** P-01 (solo Android en R1)
- **Release:** R1b (tarea R1.11) · **Depende de:** specs 001 (perfil con zona y silencio) y 004 · **Estado:** en construcción (`dev/r1`)

## Objetivo

Que un hábito con hora llegue como notificación con la app cerrada, sin volverse ruido.

## Criterios de aceptación

1. CUANDO un hábito está a las 14:15 y no tiene check-in, la notificación sale entre las 14:15 y las 14:17 de la hora local del usuario, con el plan si-entonces como texto.
2. SI ya hay check-in ese día, ENTONCES no se envía nada.
3. Tocar la notificación abre el check-in de ese hábito.
4. Con el límite diario alcanzado (4 por defecto), no se envían más ese día; quedan solo en Hoy.
5. En la franja de silencio (22:00–07:00 por defecto, puede cruzar la medianoche) no se envía.
6. Un hábito recibe como máximo un recordatorio por día local, aunque el cron corra dos veces.
7. Las suscripciones que responden 404 o 410 se borran; cada decisión queda en `envio_notificacion` (RNF-07).
8. En Cuenta: activar tras un toque (como exige iOS), apagar en este dispositivo, y editar límite (0–20) y silencio.
9. Cada usuario ve solo sus suscripciones; nadie escribe `envio_notificacion` desde el navegador.
10. La decisión coincide con `contracts/vectores-recordatorios.json`.

## Qué pasa cuando algo falla

- Sin llaves VAPID: Cuenta dice "Los recordatorios aún no están configurados" y la función responde 503.
- Permiso denegado: "Bloqueaste las notificaciones…".

## Fuera de alcance

- Resumen matutino (HU-13, R2.7), posponer (HU-11) e iPhone (P-01).
