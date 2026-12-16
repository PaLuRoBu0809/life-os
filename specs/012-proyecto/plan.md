# Plan 012 — Proyecto

- Migración `crear_proyectos`: `proyecto` (con `okr_id`), `check_in_proyecto` (proyección de `check_in.datos` por trigger, como Lectura), `indicador_avance` (`formula.fuente`: `HORAS_PROFUNDAS`, `DIAS_CON_AVANCE`, `ACERCA_META` o `MANUAL`), `indicador_semana` (valores manuales por lunes) y `problema` (único por indicador y semana). `validar_objetivo_padre` acepta resultados clave TRIMESTRALES bajo un OKR TRIMESTRAL (P-31).
- Dominio `tipos/proyecto/domain`: `tipo.ts`, `okr.ts` (validación, %, trimestre, historial), `scorecard.ts` (valor semanal, color, 13 semanas, subir meta, revisar estrategia), `proyecto.ts` (siguiente paso y bloqueos).
- Presentación: `FormularioProyecto` (check-in), `PantallaProyectos`, `PantallaProyecto` con `SeccionOkr`, `SeccionScorecard`, `SeccionProblemas` y notas.
