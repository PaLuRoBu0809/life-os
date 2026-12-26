# ADR 0022 — Google Calendar en el MVP, sincronización en un solo sentido para editar

- **Estado:** aceptada (2026-12-26)
- **Fecha:** 2026-12-26
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

Confirmado el 22 de diciembre (HU-HOY-21 a 24): Google Calendar entra en el MVP. Los eventos de Google se ven en gris en Hoy como tiempo ocupado y no se editan desde Life OS; los bloques de Life OS se copian a un calendario propio "Life OS" en Google, con solo título y área. Editar en las dos direcciones queda para después del MVP.

## Decisión

- **Lectura** de los calendarios que elija el usuario con sincronización incremental (`syncToken`) y canales de notificación de cambios (`watch`) que llaman a una Edge Function (`supabase/functions/google-calendar/`). Los eventos se guardan en `evento_externo` y se sincronizan a la app.
- **Escritura** solo en el calendario "Life OS" que crea la app; los cambios hechos en Google a esos eventos no se aplican y generan un aviso (HU-HOY-23).
- Tokens de Google solo en el servidor (tabla `conexion_google` cifrada, sin acceso desde la app).
- Se piden los permisos más estrechos que permitan esto; se documentan en `docs/integraciones.md` junto con la verificación de la app OAuth de Google (sin verificar, Google muestra la pantalla de "app no verificada" y limita a 100 usuarios nuevos; para dos usuarios no bloquea).

## Consecuencias

- Hay una Edge Function con cron de renovación de canales.
- Sin internet se ven los últimos eventos guardados con la hora de actualización (HU-HOY-24).
- Antes de publicar en Play hay que pasar la verificación de permisos sensibles.

## Cuándo revisarla

Si el equipo pide editar eventos de Google desde Life OS.
