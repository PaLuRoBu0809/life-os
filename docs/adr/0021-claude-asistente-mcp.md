# ADR 0021 — El asistente es Claude, conectado a Supabase por MCP

- **Estado:** aceptada (2026-12-26)
- **Fecha:** 2026-12-26
- **Autores:** Isaac Cano, Pablo Rodríguez
- **Reemplaza en parte:** ADR 0007 (OpenRouter `:free`) y ADR 0012 (flujo de agentes)

## Contexto

Se evaluó un asistente conversacional dentro de la app con OpenRouter y Whisper (hablar, registrar una serie, pedir feedback). Los modelos gratuitos tienen límites diarios bajos (50 solicitudes al día sin créditos, 1.000 con al menos 10 USD comprados) y menor fiabilidad con herramientas. La suscripción de Claude **no se puede usar dentro de una app propia**: Anthropic exige API key para productos y servicios que integran Claude, incluido el Agent SDK. En cambio, la app de Claude (web, escritorio y móvil, también en modo de voz con Opus o Sonnet) puede usar **conectores MCP remotos** con las herramientas que uno construya, dentro de la suscripción.

## Opciones

1. **Chat propio en la app con OpenRouter.** Barato, pero peor calidad y límites.
2. **Chat propio con API key de Claude.** La mejor calidad, pero se paga por tokens aparte y hay que construir chat, voz y Edge Function.
3. **Claude como asistente vía MCP**: la app no tiene chat; Claude entiende la app leyendo Supabase.

## Decisión

**Opción 3**, en dos fases, **después de construir la app** (la app no se diseña en función de Claude):

- **Fase 1 (lectura):** el servidor MCP oficial de Supabase, limitado al proyecto (`project_ref`), en **solo lectura** (`read_only=true`) y con los grupos de herramientas mínimos (`features=database,docs`). Claude lee el esquema (con `COMMENT ON` en tablas y columnas) y los resúmenes del ADR 0020.
- **Fase 2 (lectura y escritura con validación):** servidor MCP propio en una Edge Function (`supabase/functions/mcp/`), con OAuth de Supabase Auth, RLS por usuario y herramientas de dominio (`gym_registrar_serie`, `lectura_registrar`, `nota_crear`, `hoy_consultar`…), que llaman a la misma validación que la app. Nada de SQL libre.
- **Funciones automáticas** de la app (diagnóstico de una línea, sugerencias de enlaces y etiquetas, pregunta de tarjeta): siguen en una Edge Function con OpenRouter (lo vigente del ADR 0007), con plantilla fija si no hay IA.
- Un chat dentro de la app con API key de Claude queda **fuera del MVP**.

## Consecuencias

- Calidad de Claude sin costo por tokens; voz desde la app de Claude.
- Claude solo ve lo sincronizado; si algo se registró sin conexión, aparece al sincronizar.
- Riesgo: inyección de prompts desde el contenido de notas o libros. Mitigación: solo lectura en fase 1, herramientas cerradas en fase 2, y el texto del usuario siempre es dato (CLAUDE.md, reglas de IA).
- Detalle en `docs/mcp.md`.

## Cuándo revisarla

Si Anthropic cambia las condiciones de los conectores, o si el uso diario pide registrar sin abrir Claude (entonces, opción 2).
