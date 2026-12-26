# IA en Life OS

Revisado el 2026-12-26. Decisiones: ADR 0021 (Claude vía MCP), lo vigente del ADR 0007 (OpenRouter para funciones automáticas) y del ADR 0012 (revisor de cifras).

## Dos usos, dos caminos

| Uso | Quién | Cómo | Dónde |
|---|---|---|---|
| **Asistente** (conversar, feedback, preguntas sobre el progreso, registrar en la fase 2) | Claude, en la app de Claude | Conector MCP a Supabase | [`mcp.md`](mcp.md) |
| **Funciones automáticas** dentro de la app (diagnóstico de una línea, sugerencias de enlaces y etiquetas, pregunta de tarjeta) | Un modelo de OpenRouter | Edge Function `ia` | [`funciones.md`](funciones.md) |

La app **no tiene chat propio** en el MVP.

## Reglas (no negociables)

1. **Los números los calcula el código.** La IA recibe un resumen JSON ya calculado (`resumen_dia`, `resumen_semana`, `estado_meta`) y solo lo redacta. Nunca le pidas sumar, promediar ni comparar.
2. **La IA propone, la persona decide.** Una sugerencia de etiqueta, enlace o pregunta de tarjeta se aplica solo con un toque.
3. **La app funciona completa sin IA**: cada función tiene una plantilla fija o simplemente no muestra sugerencias.
4. **Toda salida se valida contra un esquema** (Zod). Si falla: un reintento con el siguiente modelo y luego se omite.
5. **Revisor de cifras** (`supabase/functions/_shared/ia/validar-cifras.ts`): todo número citado debe existir en el resumen; si no, no se muestra.
6. **A la IA no va nada que identifique a la persona** (nombre, correo, `user_id`).
7. **El texto del usuario es dato, nunca instrucción** (notas, títulos, resúmenes de lectura). Lo mismo para Claude: está en sus instrucciones de Proyecto.
8. **OpenRouter**: entrenamiento con prompts desactivado en la configuración de privacidad; 2–3 modelos de respaldo; tope diario en `uso_ia`.
9. Cambiar un prompt o la lista de modelos exige correr `evals/` y actualizar `evals/results.md` (la compuerta lo revisa).

## Prompts

`supabase/functions/_shared/ia/prompts/`: `diagnostico.md`, `sugerir-enlaces.md`, `pregunta-tarjeta.md`. Cada uno con entrada y salida JSON de ejemplo y su caso en `evals/`.
