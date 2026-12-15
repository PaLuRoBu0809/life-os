# Plan 002 — Núcleo de datos y contrato de tipos

## Archivos

| Archivo | Qué hace |
|---|---|
| `supabase/migrations/<ts>_crear_nucleo.sql` | `area`, `objetivo`, `habito`, `check_in`, `metrica_personalizada`, `nota`; RLS, checks, índices, triggers |
| `web/src/shared/supabase/tipos.ts` | Regenerado con `npm run db:tipos` |
| `web/src/features/tipos/contrato.ts` | Interfaz `TipoDeSeguimiento`, `ReglaAlerta` (con `prioridad`), `PreguntaDeReflexion` |
| `web/src/features/tipos/registro.ts` | Catálogo de claves (`CLAVES_DE_TIPO`), tipos disponibles por release, `obtenerTipo(clave)` |
| `web/src/features/tipos/personalizado/` | Lo mínimo para probar el contrato: esquema `{ valores: { [metricaId]: valor } }` (P-10). El formulario es de la spec 003 |
| `web/src/features/tipos/index.ts` | Exporta contrato y registro |
| `web/src/features/nucleo/infrastructure/*.rls.test.ts` | Pruebas de RLS por tabla con `web/src/test/rls.ts` |
| `web/src/features/nucleo/infrastructure/nucleo.integracion.test.ts` | Unicidad de check-in, trigger de horizonte, `on delete set null`, búsqueda de notas |

## Datos

Columnas exactas en `docs/datos.md` › Núcleo (incluye `objetivo` con horizonte y `nota`). Reglas comunes:

- `id uuid primary key default gen_random_uuid()` (el cliente puede mandarlo, ADR 0006); `user_id uuid not null default auth.uid() references auth.users on delete cascade`.
- Políticas `propietario_*` para `select`, `insert`, `update`, `delete` con `user_id = (select auth.uid())` y `with check` igual; `revoke all ... from anon`. Mismo patrón que `20261209152412_crear_perfil.sql`.
- Enums como `text` + `check`.
- `check_in`: `unique (habito_id, fecha, secuencia)`, `check (estado <> 'NO_HECHO' or motivo_no_hecho is not null)`.
- `objetivo`: trigger `validar_objetivo_padre` (mismo usuario, horizonte mayor; orden `DIARIO < SEMANAL < MENSUAL < TRIMESTRAL < SEMESTRAL`), `objetivo_padre_id ... on delete set null`.
- `nota`: `create extension if not exists unaccent`; función inmutable `public.texto_busqueda(text)` que envuelve `unaccent`; `busqueda tsvector generated always as (to_tsvector('spanish', public.texto_busqueda(coalesce(titulo,'') || ' ' || coalesce(idea,'') || ' ' || coalesce(cuerpo,'')))) stored`; índice GIN.
- Trigger `limpiar_enlaces_de_nota` en `check_in`, `habito` y `objetivo` (`after delete`) que pone `entidad_id = null` en las notas enlazadas.
- Índices: `check_in (user_id, fecha)`, `habito (user_id, activo)`, `objetivo (user_id, horizonte, periodo_inicio)`.

## Funciones

Ninguna Edge Function.

## Pruebas

| Criterio | Prueba | Tipo |
|---|---|---|
| 1, 2 | `<tabla>.rls.test.ts › B no ve ni modifica a A` (una por tabla, con el ayudante de `web/src/test/rls.ts`) | integración |
| 3, 4 | `nucleo.integracion.test.ts › check_in: unicidad y checks` | integración |
| 5, 6, 7 | `nucleo.integracion.test.ts › objetivo: padre, horizonte y periodo` | integración |
| 8, 9 | `nucleo.integracion.test.ts › nota: búsqueda y enlaces` | integración |
| 10 | `nucleo.integracion.test.ts › actualizado_en` | integración |
| 11 | `tipos/registro.test.ts`, `tipos/personalizado/esquema.test.ts` | unitaria |
| 12 | `npm run typecheck` en la CI | automática |

## Riesgos y decisiones provisionales

- `unaccent` no es inmutable: por eso la función envoltorio marcada `immutable` (patrón conocido de PostgreSQL); si Supabase cambia el `search_path`, la función fija `public.unaccent` y `search_path = ''`.
- El enlace polimórfico de `nota` no tiene clave foránea (ADR 0018): lo cubren el trigger de limpieza y la RLS de la tabla enlazada.
