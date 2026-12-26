---
description: Crea o actualiza la spec de una historia o funcionalidad (specs/NNN-nombre/spec.md) siguiendo SDD
argument-hint: "HU-XX [HU-YY…] o nombre de la funcionalidad"
---

Sigue la skill `implementar-historia` (pasos 1 y 2) para: $ARGUMENTS

1. Lee la historia en `docs/requisitos/`, los ADR relacionados, `docs/preguntas-abiertas.md` y la pantalla en `docs/diseno.md`.
2. Crea `specs/NNN-nombre-corto/spec.md` desde `specs/_plantillas/spec.md`; NNN es el número de la etapa de `docs/sesiones.md` en 3 dígitos (E5 → `005`).
3. Escribe criterios verificables (Dado/Cuando/Entonces o EARS), qué pasa cuando algo falla y qué queda fuera.
4. Si falta una decisión, agrégala a `docs/preguntas-abiertas.md` y márcala en la spec.
5. Agrega la fila en `specs/README.md`.

No escribas código. Termina mostrando la spec y la lista de preguntas que necesitan respuesta antes de planear.
