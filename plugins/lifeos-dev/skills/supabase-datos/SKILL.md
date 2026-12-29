---
name: supabase-datos
description: Cómo crear migraciones, políticas RLS, pruebas con dos usuarios y tipos generados en el Supabase de Life OS. Úsala al tocar supabase/migrations, el acceso a datos desde app/ o docs/datos.md.
---

# Datos en Supabase

Fuente de verdad: ADR 0003, ADR 0004 y `docs/datos.md`.

## Migración nueva

```bash
supabase migration new crear_libro      # crea supabase/migrations/<timestamp>_crear_libro.sql
supabase db reset                        # borra la base local y aplica todo: antes mira si tiene datos que importen
supabase gen types typescript > app/src/shared/supabase/tipos.ts
```

Reglas (el hook y la CI bloquean las dos primeras):
1. **Nunca edites una migración ya versionada**: crea otra.
2. **Toda tabla nueva**: `enable row level security` + al menos una política.
3. `id uuid primary key` sin default: lo genera el teléfono, para que reenviar sea idempotente. Si hay una sola fila por usuario, `id = user_id`.
4. `user_id uuid not null default auth.uid() references auth.users on delete cascade`, `creado_en`, `actualizado_en` y `borrado_en`.
5. Trigger `conservar_mas_reciente`: gana el `actualizado_en` más nuevo (ADR 0017).
6. Permisos: `select, insert, update` para `authenticated`; nada para `anon`; sin `delete` (se borra con `borrado_en`).
7. Enums como `text check (x in (...))`. `COMMENT ON` en la tabla y en cada columna no obvia: Claude los lee por MCP.
8. Una referencia a otra tabla del usuario incluye `user_id` en la llave foránea (mira `bloque.dia_id`): RLS no revisa las llaves foráneas.
9. Si la tabla se usa en el teléfono, en el mismo PR (lo revisa `esquema.test.ts`):
   - `alter publication powersync add table public.<tabla>;` en su migración;
   - una consulta filtrada por `auth.user_id()` en `supabase/powersync/sync-config.yaml`;
   - la tabla en `app/src/shared/datos/esquema.ts`, después de las tablas a las que apunta.
10. Actualiza `docs/datos.md` en el mismo PR.

Plantilla:

```sql
create table public.libro (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  titulo text not null check (length(btrim(titulo)) between 1 and 200),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz
);
comment on table public.libro is 'Libros del usuario.';
alter table public.libro enable row level security;
create policy propietario on public.libro
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.libro from anon, authenticated;
grant select, insert, update on public.libro to authenticated;
grant all on public.libro to service_role;
create trigger libro_conservar_mas_reciente before insert or update on public.libro
  for each row execute function public.conservar_mas_reciente();
create index libro_user_id_idx on public.libro (user_id);
```

## Prueba con dos usuarios (obligatoria por tabla)

Agrega la tabla a `TABLAS` y a `llenar` en `app/src/shared/pruebas/nucleo.integracion.test.ts`, o crea `<tabla>.integracion.test.ts` en la feature con `crearDosUsuarios()` de `shared/pruebas/usuarios.ts`. Se corren aparte de `npm test` porque necesitan Docker:

```bash
npx supabase start                       # en la raíz
node scripts/powersync-local.mjs iniciar # en la raíz
cd app && npm run test:integracion
```

## Nunca

- La llave `service_role` en `app/`.
- Una tabla sin RLS, ni una vista sin `security_invoker = true`.
