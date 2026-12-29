# ADR 0018 — Recordatorios como notificaciones locales programadas

- **Estado:** aceptada (2026-12-26)
- **Fecha:** 2026-12-26
- **Autores:** Isaac Cano, Pablo Rodríguez
- **Reemplaza:** ADR 0005 (Web Push + pg_cron)

## Contexto

Decisiones confirmadas de Hoy: suenan solo el recordatorio de cada bloque (5 min antes), el de repasos y el de lectura; **máximo 5 al día**, silencio de **22:00 a 06:00**; lo que pase el límite o caiga en silencio va a la bandeja sin sonar; logros y resúmenes nunca suenan (HU-HOY-18 a 20). Todo es configurable.

## Opciones

1. **Push desde el servidor** (pg_cron + Edge Function + FCM). Funciona aunque el plan cambie en otro teléfono, pero depende de red y de un cron por minuto.
2. **Notificaciones locales** con `expo-notifications`, programadas por la app cuando se arma o cambia el plan del día.

## Decisión

**Opción 2.**

- Al tocar "Comenzar mi día" (HU-HOY-06) y cada vez que cambia un bloque, la app recalcula y reprograma las notificaciones del día.
- El cálculo del límite y del silencio es una función pura de dominio (`app/src/features/avisos/domain/programar.ts`) con vectores en `contracts/vectores-avisos.json`.
- Lo que no suena se guarda en la tabla `aviso` para la bandeja.
- Push remoto queda para después del MVP (por ejemplo, el reporte semanal o cambios de Google Calendar con la app cerrada).

## Consecuencias

- Sin servidor ni cron para recordatorios; funcionan sin conexión.
- Si se cambia el plan desde otro teléfono, el primero reprograma al sincronizar.
- Android puede retrasar alarmas en ahorro de batería; HU-AJU-05 explica el permiso y Ajustes muestra cómo excluir la app.
- La app declara `USE_EXACT_ALARM` (2026-12-28): Android 14 niega `SCHEDULE_EXACT_ALARM` de fábrica y sin alarma exacta el aviso puede llegar tarde (RNF-07). Google Play solo lo acepta en apps de calendario, reloj o temporizador; si se publica allí, hay que justificarlo.
- Se retira `supabase/functions/recordatorios` del plan.

## Cuándo revisarla

Si en el Gate de 14 días los recordatorios llegan tarde o no llegan en más del 5 % de los casos.
