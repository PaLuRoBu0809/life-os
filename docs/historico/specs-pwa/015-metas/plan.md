# Plan 015 — Metas y revisión

- Migración `crear_revision_semanal`: trigger `objetivo_desenlazar_hijas` (archivar o bajar horizonte) y tabla `revision_semanal` (única por usuario y lunes, máximo 3 prioridades).
- Feature `features/metas`: dominio `meta.ts` (horizontes, periodo, medición, validar padre), `avance.ts` (avance y cierre) y `revision.ts` (semana a revisar, prioridades, resumen por área); `PantallaMetas`, `PantallaRevision` y `TarjetaPrioridades`.
- La app une las features: `RutaRevision` pasa `alGuardar` que llama a `useLlevarRojosAProblemas` de Proyecto; `RutaHoy` pone prioridades y repasos en el encabezado.
