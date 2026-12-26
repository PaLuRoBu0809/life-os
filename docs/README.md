# Documentación de Life OS

Life OS se construye con **SDD (Spec-Driven Development)**: primero se especifica, luego se planea y luego se construye. La especificación es la fuente de verdad. Si el código y los documentos no coinciden, se corrige uno de los dos en el mismo PR.

Nivel de rigor: **spec-first con camino a spec-anchored**. No es waterfall: una spec se corrige en cuanto la implementación muestra que estaba mal.

Revisado el 2026-12-26: la app pasó de PWA a **app móvil con Expo** y del modelo de hábitos al **calendario como centro**. Lo anterior está en [`historico/`](historico/).

## Las capas

| Capa | Pregunta | Dónde |
|---|---|---|
| **0. Principios** | ¿Qué no se negocia nunca? | [`constitucion.md`](constitucion.md) |
| **1. Especificación** | ¿Qué debe hacer Life OS y qué tan bien? | [`producto.md`](producto.md), [`requisitos/`](requisitos/README.md) (177 historias) y [`rnf.md`](rnf.md) |
| **Decisiones** | ¿Qué se decidió y qué falta? | [`decisiones.md`](decisiones.md) y [`adr/`](adr/README.md) |
| **2. Plan** | ¿Cómo se construye y por qué así? | [`arquitectura.md`](arquitectura.md), [`datos.md`](datos.md), [`diseno.md`](diseno.md), [`funciones.md`](funciones.md), [`integraciones.md`](integraciones.md), [`ia.md`](ia.md), [`mcp.md`](mcp.md) y [`../contracts/`](../contracts/README.md) |
| **Calidad** | ¿Cómo se asegura que el código salga limpio? | [`calidad.md`](calidad.md) |
| **3. Tareas** | ¿Qué falta, en qué orden y cómo se verifica? | [`tareas.md`](tareas.md), [`sesiones.md`](sesiones.md) (una ficha por etapa) y [`../specs/`](../specs/README.md) |

Otros: [`preguntas-abiertas.md`](preguntas-abiertas.md), [`glosario.md`](glosario.md), [`DOCUMENTACION.md`](DOCUMENTACION.md) (resumen de todo en una página), [`../evals/`](../evals/results.md).

## Cómo se trabaja una funcionalidad

1. **Especificar** (`/lifeos-dev:especificar`): `specs/NNN-nombre/spec.md` desde la historia de `requisitos/`, con sus criterios Dado/Cuando/Entonces, qué pasa cuando algo falla y qué queda fuera.
2. **Decidir**: si hay una decisión difícil de revertir, un ADR. Un ADR no se borra: se reemplaza por otro.
3. **Planear** (`/lifeos-dev:planear`): `plan.md` con archivos, tablas, fórmulas y pruebas; actualizar `datos.md`, `funciones.md` o `arquitectura.md` si cambian.
4. **Tareas**: `tasks.md` con pasos pequeños, cada uno con los criterios que cubre.
5. **Construir** (`/lifeos-dev:implementar`): una tarea a la vez, rama `dev/<tema>`, una prueba por criterio, PR que enlaza los IDs y el mockup. Al fusionar se marca la tarea.

## Material de referencia

- **Mockups definitivos** (canvas con 8 páginas por sección): https://claude.ai/artifact/UitDvza4pWf9JYkdVTctjP
- Las historias se trabajaron en documentos de Claude y se exportaron aquí el 2026-12-26; desde ahora el repositorio manda.

Si algo de esos enlaces contradice estos documentos, ganan estos documentos.

## Convención de estados

✅ hecho · 🟡 parcial · ⬜ decidido, por construir · 🔜 release futuro · 🔁 hecho pero cambia por una decisión nueva.

## Las skills del plugin no son documentación del producto

`plugins/lifeos-dev/skills/` son instrucciones para Claude Code sobre cómo construir. Remiten a estos documentos; si una skill contradice a `docs/`, gana `docs/` y se corrige la skill.
