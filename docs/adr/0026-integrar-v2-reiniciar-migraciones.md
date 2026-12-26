# ADR 0026 — Integrar la documentación v2 en `life-os` y reiniciar las migraciones

- **Estado:** aceptada (2026-12-26)
- **Fecha:** 2026-12-26
- **Autores:** Pablo Rodríguez

## Contexto

La documentación v2 (app móvil con Expo y el calendario como centro, 177 historias, ADR 0015–0025) se escribió sobre una copia del repositorio anterior al 9 de diciembre. Entre el 14 y el 16 de diciembre, `main` siguió avanzando con la R1 de la PWA:

- `web/` con fuerza, lectura, proyectos, habilidades, repaso FSRS, notas, metas y Web Push.
- 10 migraciones del modelo de hábitos y check-ins.
- Specs 002–015.
- ADR 0015–0020 con **otros temas**: herramienta personal, Google Calendar, metas por niveles, notas transversales, Claude por MCP y grafo de habilidades.

Los números de ADR chocaban y las migraciones describían un modelo que la v2 reemplaza (`dia`, `bloque`, ADR 0019).

## Decisión

1. La v2 entra a `life-os` por una rama desde `main` (`dev/documentacion-v2`). **No se reescribe la historia**: todo el trabajo anterior queda en git.
2. Lo de la R1 de la PWA que la v2 reemplaza se mueve a `docs/historico/`:
   - `adr-pwa/`: los ADR 0015–0020 de la PWA. Siguen siendo consultables, pero no están vigentes. Su contenido de producto quedó absorbido en las historias v2 y en los ADR 0019, 0021 y 0022.
   - `specs-pwa/`: specs 001–015.
   - `requisitos-v1/`: los `RF-*.md`, en su última versión.
   - `funciones-pwa/` (Web Push y recordatorios, retirados por el ADR 0018).
   - `contracts/historico/`: los vectores de la PWA.
3. **El esquema v2 empieza limpio** en la etapa E5 (`docs/sesiones.md`). Las 10 migraciones de la PWA **se quedan en `supabase/migrations/`**, porque la regla de calidad prohíbe editar o borrar una migración versionada. La primera migración de la E5 borra sus tablas, funciones y tipos (`drop … cascade`), y las siguientes crean el modelo de `datos.md`. Esas migraciones nunca se aplicaron en un proyecto de Supabase en la nube (confirmado por Pablo el 2026-12-26), así que no hay datos que migrar.
4. `web/` se queda en la versión de la R1 de la PWA, congelada (ADR 0015). Sus pruebas de integración dependen del esquema de la PWA, que la E5 borra, así que ya no corren contra el esquema nuevo. Solo se usan como referencia (P-11).

## Consecuencias

- La numeración vigente es la de la v2 (0015–0026). Si se cita un ADR "0016 Google Calendar" de antes del 26 de diciembre, es `historico/adr-pwa/0016-google-calendar.md`; el vigente es el ADR 0022.
- La regla "nunca edites una migración versionada" sigue en pie: las de la PWA no se tocan; se neutralizan con la migración de limpieza de la E5.
- Si algún día se crea un Supabase en la nube a partir de la R1, este ADR se revisa antes de aplicar migraciones nuevas.
