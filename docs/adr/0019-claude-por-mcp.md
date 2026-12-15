# ADR 0019 — Claude con acceso de solo lectura por un servidor MCP propio

- **Estado:** aceptada
- **Fecha:** 2026-12-14
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

La IA dentro de la app (OpenRouter `:free`, ADR 0007 y 0012) sirve para tareas cortas. Para **análisis profundo y retrospectivas**, Isaac quiere entrar a Claude con su plan y que Claude ya vea sus datos de Life OS, sin pagar API ([`mi-vida.md`](../mi-vida.md) §10).

## Opciones

1. **MCP oficial de Supabase**: Supabase advierte que no debe conectarse a datos de producción y da acceso a toda la base ([docs](https://supabase.com/docs/guides/ai-tools/mcp)).
2. **Servidor MCP propio de solo lectura**: pocas herramientas que devuelven resúmenes ya calculados.
3. **Solo exportar**: botón "Exportar mi semana" para pegar en Claude; sin servidor, pero manual.

## Decisión

Primero la opción 3 (rápida), luego la 2.

- **HU-80 "Exportar mi semana"**: Markdown o JSON con el resumen calculado por el código.
- **HU-81 servidor MCP** (Edge Function `mcp`, HTTP remoto), de **solo lectura**, con 4–6 herramientas: `obtener_resumen_semanal`, `obtener_gimnasio`, `obtener_proyectos`, `obtener_habilidades`, `obtener_notas`, `obtener_metas`.
- Devuelve **números ya calculados** (P3). No hay herramientas que escriban o borren.
- Autenticación por usuario: token personal largo, generado y revocable desde Cuenta, guardado como hash. La función consulta con la identidad del usuario para que la RLS se aplique. **Nunca usa la `service_role`.**
- Se agrega en Claude como conector personalizado.
- Las reglas de privacidad de la IA siguen: no se envían nombre, correo ni `user_id`.

## Consecuencias

- `docs/ia.md` pasa a tener dos capas; `docs/funciones.md` suma `mcp`.
- Tabla `token_personal` (hash, nombre, último uso, revocado) con RLS.
- Riesgo: un token filtrado da lectura de los datos. Se mitiga con revocación, último uso visible y caducidad de 90 días.

## Cuándo revisarla

Si Claude deja de admitir conectores personalizados en el plan del usuario, o si hace falta escribir desde Claude (necesitaría confirmación en la app, P4).
