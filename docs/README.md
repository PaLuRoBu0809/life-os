# Documentación de Life OS

Life OS se construye con **SDD (Spec-Driven Development)**: primero se especifica, luego se planea y luego se construye. La especificación es la fuente de verdad. Si el código y los documentos no coinciden, se corrige uno de los dos en el mismo PR.

Nivel de rigor: **spec-first con camino a spec-anchored**. La spec se escribe antes del código y se mantiene viva mientras el código cambia. No es waterfall: una spec se corrige en cuanto la implementación muestra que estaba mal.

## Las tres capas

| Capa | Pregunta | Dónde |
|---|---|---|
| **0. Principios** | ¿Qué no se negocia nunca? | [`constitucion.md`](constitucion.md) |
| **1. Especificación** | ¿Qué debe hacer Life OS y qué tan bien? | [`producto.md`](producto.md), [`requisitos/`](requisitos/README.md) (historias con Dado/Cuando/Entonces) y [`rnf.md`](rnf.md) |
| **2. Plan** | ¿Cómo se construye y por qué así? | [`adr/`](adr/README.md), [`arquitectura.md`](arquitectura.md), [`datos.md`](datos.md), [`funciones.md`](funciones.md), [`tipos-de-seguimiento.md`](tipos-de-seguimiento.md), [`ia.md`](ia.md), [`diseno.md`](diseno.md) y [`../contracts/`](../contracts/README.md) |
| **3. Tareas** | ¿Qué falta, en qué orden y cómo se verifica? | [`tareas.md`](tareas.md) y [`../specs/`](../specs/README.md) |

Otros: [`preguntas-abiertas.md`](preguntas-abiertas.md), [`glosario.md`](glosario.md), [`../evals/`](../evals/results.md).

## Cómo se trabaja una funcionalidad

1. **Especificar** (`/lifeos-dev:especificar`): crear `specs/NNN-nombre/spec.md` desde la historia de `requisitos/`. Criterios verificables (Dado/Cuando/Entonces o EARS), qué pasa cuando algo falla y qué queda fuera.
2. **Decidir**: si hay una decisión difícil de revertir, un ADR (contexto, opciones, decisión, consecuencias). Un ADR no se borra: se reemplaza por otro.
3. **Planear** (`/lifeos-dev:planear`): `plan.md` con archivos, tablas, funciones y pruebas; actualizar `datos.md`, `funciones.md` o `arquitectura.md` si cambian.
4. **Tareas**: `tasks.md` con pasos pequeños, cada uno con los criterios que cubre.
5. **Construir** (`/lifeos-dev:implementar`): una tarea a la vez, rama corta, pruebas de cada criterio, PR que enlaza los IDs. Al fusionar se marca la tarea y el estado del requisito.

Señal de sobre-especificación: si `plan.md` repite `spec.md` con otras palabras, o la spec se lee como código, sobra detalle.

## Verificación automática

Las reglas que una prueba no ve viven en [`../scripts/calidad/`](../scripts/calidad/) y corren en tres sitios:

| Dónde | Cuándo | Qué hace |
|---|---|---|
| Hook Stop de Claude Code (`.claude/hooks/compuerta.mjs`) | Al terminar cada cambio | Reglas sobre lo no commiteado + lint, typecheck y pruebas de `web/` si se tocó. Si falla, Claude lo corrige antes de terminar (máximo 2 intentos con el mismo código). |
| Hook de commit (`.claude/hooks/commit.mjs`) | Antes de `git commit` | Conventional Commits, archivos o llaves secretas y nada en `main` salvo `LIFEOS_PERMITIR_MAIN=1`. |
| CI, job `higiene` | Push y PR | `node scripts/calidad/revisar.mjs origin/main`: las mismas reglas sobre lo commiteado. |

**Fallas:** tabla nueva sin RLS, migración versionada editada, prompt o `LIFEOS_IA_MODELOS` cambiado sin `evals/results.md`, `domain` importando React o Supabase, llamada a OpenRouter fuera de `supabase/functions/_shared/ia/`, llaves en el código y archivos `.env.*`/`.pem`.
**Avisos:** código nuevo sin tocar `docs/tareas.md`, Edge Function nueva sin `docs/funciones.md`, `console.log` en `web/src`.

Si varios agentes editan en paralelo, crea `.claude/.compuerta-pausa` para que el hook Stop no verifique trabajo a medias, y bórralo antes de la verificación final.

## Convención de estados

✅ hecho · 🟡 parcial · ⬜ decidido, por construir · 🔜 release futuro · 🔁 hecho pero cambia por una decisión nueva.

## Material de referencia

- Especificación interactiva v2 (Pantalla Hoy, tipos, check-in, IA, historias, ADRs): https://claude.ai/artifact/HtTQJEDGnN1ima36np8sFn
- Mockups del flujo principal (6 pantallas): https://claude.ai/artifact/PMBztjtNKKc1xNpVuhWnJ6

Si algo de esos enlaces contradice estos documentos, ganan estos documentos.

## Las skills del plugin no son documentación del producto

`plugins/lifeos-dev/skills/` son instrucciones para Claude Code sobre cómo construir. Remiten a estos documentos; si una skill contradice a `docs/`, gana `docs/` y se corrige la skill.
