# Plan 002 — Núcleo de datos y contrato de tipos

## Archivos

| Archivo | Qué hace |
|---|---|
| `supabase/migrations/20261215180000_crear_nucleo.sql` | `area`, `objetivo`, `habito`, `check_in`, `metrica_personalizada`, `nota`; RLS, checks, índices, triggers, RPC `buscar_notas` |
| `web/src/shared/supabase/tipos.ts` | Regenerado con `npm run db:tipos` |
| `web/src/features/tipos/domain/claves.ts` | `CLAVES_DE_TIPO` (mismas que el `check` de `habito.tipo`) y `CATALOGO_DE_TIPOS` con nombre y release |
| `web/src/features/tipos/domain/contrato.ts` | `TipoDeSeguimiento`, `ReglaAlerta` (con `prioridad`), `PreguntaDeReflexion`, `evaluarAlertas` (P-12). Sin `Formulario` (P-26) |
| `web/src/features/tipos/domain/registro.ts` | `crearRegistro(implementados)` con `obtenerTipo(clave)` y `listar()`; `registroDeTipos` de la app (hoy vacío: todo "Pronto") |
| `web/src/features/tipos/personalizado/domain/esquema.ts` | Esquema `{ valores: { [metricaId]: valor } }` (P-10). El módulo completo y su registro son de R1.5 |
| `web/src/features/tipos/index.ts` | Exporta contrato, catálogo, registro y el esquema de Personalizado |
| `web/src/test/nucleo.ts`, `web/src/test/rlsDeTabla.ts` | Filas mínimas del núcleo y plantilla de RLS por tabla (sobre `web/src/test/rls.ts`) |
| `web/src/features/nucleo/infrastructure/*.rls.test.ts` | Una por tabla con `probarRlsDeTabla` |
| `web/src/features/nucleo/infrastructure/nucleo.integracion.test.ts` | Unicidad de check-in, trigger de horizonte, `on delete set null`, búsqueda de notas, `actualizado_en` |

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
| 11 | `tipos/domain/registro.test.ts`, `tipos/domain/claves.test.ts`, `tipos/personalizado/domain/esquema.test.ts` | unitaria |
| 12 | `npm run typecheck` en la CI | automática |

## Riesgos y decisiones provisionales

- `unaccent` no es inmutable: por eso la función envoltorio marcada `immutable` (patrón conocido de PostgreSQL); si Supabase cambia el `search_path`, la función fija `public.unaccent` y `search_path = ''`.
- El enlace polimórfico de `nota` no tiene clave foránea (ADR 0018): lo cubren el trigger de limpieza y la RLS de la tabla enlazada.
- `unaccent` se instala en el esquema `extensions` (convención de Supabase) y el envoltorio llama a `extensions.unaccent('extensions.unaccent', …)`.
- La búsqueda se hace con la RPC `buscar_notas(consulta)` (`security invoker`): así la consulta pasa por el mismo `unaccent` que el texto y "sesión" = "sesion". `textSearch` directo desde el cliente no quitaría las tildes.
- Las FK no miran la RLS: una fila podría colgarse de un `area_id` ajeno. Se evita con `exists (...)` en el `with check` de cada política (la subconsulta sí pasa por la RLS). Probado en cada `*.rls.test.ts`.
- Realtime (provisional): `area`, `habito` y `check_in` entran a `supabase_realtime` para sincronizar entre dispositivos (HU-03); `objetivo` y `nota` cuando sus pantallas lo pidan.
- `motivo_no_hecho` usa la lista de HU-46 y `metrica_personalizada.periodo` los horizontes `DIARIO`/`SEMANAL`/`MENSUAL` (provisional hasta la spec 003).
