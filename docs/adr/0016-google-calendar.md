# ADR 0016 — Sincronizar la plantilla semanal con Google Calendar

- **Estado:** aceptada
- **Fecha:** 2026-12-14
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

Los días cambian de un momento a otro, pero hay franjas estables (mañana gimnasio, tarde proyectos, noche lectura y repaso). De Notion lo único que funcionó fue el calendario que avisaba. Isaac decidió usar **Google Calendar** para los avisos de los bloques ([`mi-vida.md`](../mi-vida.md) §2). Web Push (ADR 0005) sirve para hábitos, pero no ve el resto de la agenda de la persona.

## Opciones

1. **Solo Web Push propio**: no se ve junto al resto de eventos y en iPhone depende de la PWA instalada.
2. **Archivo `.ics` de suscripción**: Google lo refresca cada varias horas; los cambios del día llegan tarde.
3. **API de Google Calendar desde una Edge Function**: los bloques se crean, mueven y borran como eventos reales; el calendario avisa.

## Decisión

Opción 3.

- La app guarda la **plantilla semanal** (`bloque_semanal`) y los **ajustes del día**; la fuente de verdad es Life OS.
- La Edge Function `calendario` escribe los bloques como eventos en un calendario dedicado "Life OS" de la cuenta Google del usuario (crea, actualiza o borra por `id` de evento guardado).
- Autorización: consentimiento OAuth aparte con el alcance mínimo `https://www.googleapis.com/auth/calendar.app.created` (solo calendarios que crea la app), pedido desde la pantalla de ajustes, no al iniciar sesión. El *refresh token* se guarda cifrado en el servidor y nunca llega al navegador.
- Web Push (ADR 0005) se mantiene para los recordatorios de hábitos.
- La sincronización es **de Life OS hacia Google**; lo que se cambie en Google no vuelve (por ahora).

## Consecuencias

- Tabla `bloque_semanal` y `calendario_conexion` (token cifrado) con RLS; `docs/datos.md` y `docs/funciones.md` cambian.
- El proyecto de Google Cloud necesita la API de Calendar activa y la pantalla de consentimiento con el alcance agregado.
- Riesgo: si el token se revoca, la función marca la conexión como caída y la app avisa "Vuelve a conectar Google Calendar".

## Cuándo revisarla

Si hace falta sincronización en los dos sentidos o si el alcance `calendar.app.created` no alcanza.
