# Plan 014 — Repaso

- Migración `crear_repaso`: `pregunta` (PROPIA y APROBADA por defecto), `repaso` (nace por trigger con cada pregunta; `estado_fsrs` null = nueva), `registro_repaso` (historial, P-29) y RPC `responder_repaso` (security invoker, todo o nada).
- Feature `features/repaso`: dominio `repaso.ts` (calificaciones, acierto, atrasado, repasos de hoy, retención por habilidad) y `fsrs.ts` (`ts-fsrs` serializado a JSON); `CrearPreguntas`, `PantallaRepasos`, `TarjetaRepasosDeHoy`.
- La app une las features: `RutaNotas` pone "Crear preguntas" en cada nota (slot `accionesDeNota`), `RutaHoy` pone la tarjeta en el encabezado y `RutaHabilidades` pasa las retenciones. Así notas, repaso y tipos no se importan en ciclo.
