-- R1.17 · Metas por niveles y revisión semanal (spec 015; HU-71, 72, 40; ADR 0017; P-33).
-- `objetivo` ya existe (crear_nucleo). Aquí: al archivar una meta o bajar su horizonte, sus hijas quedan sin
-- padre (HU-71), y la tabla de la revisión semanal con sus 3 prioridades (HU-40).

-- ───────────────────────── metas: desenlazar hijas (HU-71) ─────────────────────────
create function public.desenlazar_hijas_de_objetivo()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.archivado_en is not null and old.archivado_en is null then
    update public.objetivo set objetivo_padre_id = null where objetivo_padre_id = new.id;
    return new;
  end if;

  if new.horizonte is distinct from old.horizonte then
    update public.objetivo o
    set objetivo_padre_id = null
    where o.objetivo_padre_id = new.id
      and public.orden_horizonte(o.horizonte) >= public.orden_horizonte(new.horizonte)
      and not (new.medicion ->> 'tipo' = 'OKR' and new.horizonte = 'TRIMESTRAL' and o.horizonte = 'TRIMESTRAL');
  end if;
  return new;
end;
$$;

create trigger objetivo_desenlazar_hijas
  after update of archivado_en, horizonte on public.objetivo
  for each row execute function public.desenlazar_hijas_de_objetivo();

-- ───────────────────────── revision_semanal (HU-40) ─────────────────────────
create table public.revision_semanal (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  -- Lunes de la semana revisada.
  semana date not null check (extract(isodow from semana) = 1),
  funciono text check (funciono is null or length(funciono) <= 2000),
  no_funciono text check (no_funciono is null or length(no_funciono) <= 2000),
  prioridades text[] not null default '{}' check (cardinality(prioridades) <= 3),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  constraint revision_semanal_unica unique (user_id, semana)
);

alter table public.revision_semanal enable row level security;

create policy propietario_lee on public.revision_semanal for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.revision_semanal for insert to authenticated with check (user_id = (select auth.uid()));
create policy propietario_actualiza on public.revision_semanal for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario_borra on public.revision_semanal for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.revision_semanal from anon;

create trigger revision_semanal_marcar_actualizado_en before update on public.revision_semanal for each row execute function public.marcar_actualizado_en();
