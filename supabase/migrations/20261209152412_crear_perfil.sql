-- R0.4 · Spec 001 (HU-01, HU-03) · docs/datos.md › perfil
-- Una fila por usuario. La crea el trigger al registrarse; el cliente solo la lee y la actualiza.

create table public.perfil (
  user_id uuid primary key references auth.users on delete cascade,
  nombre_visible text not null check (length(btrim(nombre_visible)) between 1 and 60),
  -- IANA (America/Bogota). Null hasta que el navegador la informe en el primer inicio de sesión:
  -- con Google no hay forma de mandarla al registrarse; con enlace mágico llega en los metadatos.
  zona_horaria text check (zona_horaria is null or length(zona_horaria) between 1 and 64),
  limite_notificaciones smallint not null default 4 check (limite_notificaciones between 0 and 20),
  silencio_desde time not null default '22:00',
  silencio_hasta time not null default '07:00',
  kpis_elegidos text[] not null default '{}' check (cardinality(kpis_elegidos) <= 5),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

alter table public.perfil enable row level security;

-- Sin insert ni delete desde el cliente: la fila nace con el usuario y muere con él (on delete cascade).
create policy propietario_lee on public.perfil
  for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_actualiza on public.perfil
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke all on public.perfil from anon;
revoke insert, delete, truncate on public.perfil from authenticated;

-- Crear el perfil al registrarse (criterio 2 de la spec 001)
create function public.crear_perfil_al_registrarse()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  metadatos jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  nombre text;
begin
  nombre := coalesce(
    nullif(btrim(metadatos ->> 'nombre_visible'), ''),
    nullif(btrim(metadatos ->> 'full_name'), ''),
    nullif(btrim(metadatos ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Tú'
  );
  insert into public.perfil (user_id, nombre_visible, zona_horaria)
  values (new.id, left(nombre, 60), nullif(metadatos ->> 'zona_horaria', ''));
  return new;
end;
$$;

revoke execute on function public.crear_perfil_al_registrarse() from public, anon, authenticated;

create trigger al_registrarse_crear_perfil
  after insert on auth.users
  for each row execute function public.crear_perfil_al_registrarse();

-- Marca de actualización (la reutilizan las tablas siguientes)
create function public.marcar_actualizado_en()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

create trigger perfil_marcar_actualizado_en
  before update on public.perfil
  for each row execute function public.marcar_actualizado_en();

-- Realtime (HU-03, criterio 7): cambios de nombre_visible llegan a los otros dispositivos.
alter publication supabase_realtime add table public.perfil;
