---
description: Escribe plan.md y tasks.md de una spec aprobada
argument-hint: "specs/NNN-nombre"
---

Sigue la skill `implementar-historia` (paso 3) para la spec en $ARGUMENTS.

1. Confirma que `spec.md` no tiene preguntas abiertas sin responder; si las tiene, detente y dilo.
2. Escribe `plan.md` desde `specs/_plantillas/plan.md`: archivos por capa, tablas con RLS, funciones, una prueba por criterio, riesgos.
3. Si hay una decisión difícil de revertir, propone un ADR nuevo (`docs/adr/0000-plantilla.md`) con estado "propuesta".
4. Escribe `tasks.md`: tareas pequeñas, cada una con los criterios que cubre, terminando en una tarea de verificación.
5. Agrega las tareas resumidas a `docs/tareas.md` bajo su release.

No escribas código. Revisa que el plan no repita la spec con otras palabras.
