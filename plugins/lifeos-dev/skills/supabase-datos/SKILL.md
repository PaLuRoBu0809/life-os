---
name: supabase-datos
description: Cómo crear migraciones, políticas RLS, pruebas con dos usuarios, Realtime y tipos generados en el Supabase de Life OS. Úsala al tocar supabase/migrations, el acceso a datos desde web/ o docs/datos.md.
---

# Datos en Supabase

Fuente de verdad: ADR 0003, ADR 0004 y `docs/datos.md`.

## Migración nueva

```bash
supabase migration new crear_libro      # crea supabase/migrations/<timestamp>_crear_libro.sql
supabase db reset                        # aplica todo desde cero + seed.sql
supabase gen types typescript --local > web/src/shared/supabase/tipos.ts
```

Reglas (el hook y la CI bloquean las dos primeras):
1. **Nunca edites una migración ya versionada**: crea otra.
2. **Toda tabla nueva**: `enable row level security` + al menos una política.
3. `id uuid primary key` sin default: lo genera el cliente (`crypto.randomUUID()`), para que reenviar sea idempotente.
4. `user_id uuid not null default auth.uid() references auth.users on delete cascade` + índice.
5. Enums como `text check (x in (...))`.
6. Actualiza `docs/datos.md` en el mismo PR.

Plantilla:

```sql
create table public.libro (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  titulo text not null check (length(titulo) between 1 and 200),
  paginas_total integer not null check (paginas_total > 0),
  creado_en timestamptz not null default now()
);
alter table public.libro enable row level security;
create policy propietario on public.libro
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create index libro_user_id_idx on public.libro (user_id);
```

Tablas de solo inserción (`decision`): políticas separadas `for select` y `for insert`, sin `update` ni `delete`.

## Prueba con dos usuarios (obligatoria por tabla)

```ts
// web/src/features/lectura/infrastructure/libro.rls.test.ts
import { crearUsuariosDePrueba } from '@/test/rls';

it('B no ve ni modifica los libros de A', async () => {
  const { a, b } = await crearUsuariosDePrueba();
  const id = crypto.randomUUID();
  await a.from('libro').insert({ id, titulo: 'Atomic Habits', paginas_total: 320 }).throwOnError();
  const { data } = await b.from('libro').select().eq('id', id);
  expect(data).toEqual([]);
  const { count } = await b.from('libro').update({ titulo: 'x' }, { count: 'exact' }).eq('id', id);
  expect(count).toBe(0);
});
```

## Realtime

Agrega la tabla a la publicación (`alter publication supabase_realtime add table public.check_in;`) y en la PWA invalida la consulta de TanStack Query al recibir el cambio, en lugar de mezclar estados a mano.

## Nunca

- La llave `service_role` en `web/`.
- Consultas sin pasar por RLS desde la PWA (no existen: todo pasa por RLS).
