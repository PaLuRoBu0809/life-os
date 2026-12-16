-- R1.15 · Tipo Habilidad y roadmap (spec 013; HU-65, 66, 68; ADR 0020; P-32).
-- `check_in.datos` de un hábito HABILIDAD es la fuente del registro de aprendizaje; un trigger lo proyecta a
-- `sesion_habilidad` y copia `en_roadmap` de la habilidad en ese momento (el registro fuera del roadmap queda
-- marcado como desvío, HU-68). Las conexiones del grafo no admiten ciclos (P-32). La retención se calcula en el
-- código con los repasos FSRS (R1.16).

-- ───────────────────────── habilidad ─────────────────────────
create table public.habilidad (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  area_id uuid references public.area on delete set null,
  nombre text not null check (length(btrim(nombre)) between 1 and 80),
  nivel_percibido smallint not null default 1 check (nivel_percibido between 1 and 5),
  en_roadmap boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index habilidad_usuario on public.habilidad (user_id);

-- ───────────────────────── habilidad_relacion (HU-66) ─────────────────────────
create table public.habilidad_relacion (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  origen_id uuid not null references public.habilidad on delete cascade,
  destino_id uuid not null references public.habilidad on delete cascade,
  creado_en timestamptz not null default now(),
  constraint habilidad_relacion_unica unique (origen_id, destino_id),
  constraint habilidad_relacion_sin_bucle check (origen_id <> destino_id)
);
create index habilidad_relacion_destino on public.habilidad_relacion (destino_id);

-- ───────────────────────── sesion_habilidad (HU-65) ─────────────────────────
create table public.sesion_habilidad (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  check_in_id uuid not null unique references public.check_in on delete cascade,
  habilidad_id uuid not null references public.habilidad on delete cascade,
  minutos integer not null check (minutos between 0 and 1440),
  dificultad smallint check (dificultad is null or dificultad between 1 and 5),
  aprendido text check (aprendido is null or length(aprendido) <= 1000),
  fuente text check (fuente is null or fuente in ('CURSO', 'DOCUMENTACION', 'PROYECTO', 'LIBRO', 'VIDEO', 'OTRA')),
  es_repaso boolean not null default false,
  funciona text check (funciona is null or funciona in ('SI', 'PARCIAL', 'NO')),
  -- Copia de `habilidad.en_roadmap` al guardar: false = desvío (HU-68).
  en_roadmap boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index sesion_habilidad_habilidad on public.sesion_habilidad (habilidad_id);

-- ───────────────────────── RLS ─────────────────────────
alter table public.habilidad enable row level security;
alter table public.habilidad_relacion enable row level security;
alter table public.sesion_habilidad enable row level security;

create policy propietario_lee on public.habilidad for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.habilidad for insert to authenticated
  with check (user_id = (select auth.uid()) and (area_id is null or exists (select 1 from public.area a where a.id = area_id)));
create policy propietario_actualiza on public.habilidad for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and (area_id is null or exists (select 1 from public.area a where a.id = area_id)));
create policy propietario_borra on public.habilidad for delete to authenticated using (user_id = (select auth.uid()));

create policy propietario_lee on public.habilidad_relacion for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.habilidad_relacion for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.habilidad h where h.id = origen_id)
    and exists (select 1 from public.habilidad h where h.id = destino_id));
create policy propietario_actualiza on public.habilidad_relacion for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.habilidad h where h.id = origen_id)
    and exists (select 1 from public.habilidad h where h.id = destino_id));
create policy propietario_borra on public.habilidad_relacion for delete to authenticated using (user_id = (select auth.uid()));

create policy propietario_lee on public.sesion_habilidad for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.sesion_habilidad for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.check_in c where c.id = check_in_id)
    and exists (select 1 from public.habilidad h where h.id = habilidad_id));
create policy propietario_actualiza on public.sesion_habilidad for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.check_in c where c.id = check_in_id)
    and exists (select 1 from public.habilidad h where h.id = habilidad_id));
create policy propietario_borra on public.sesion_habilidad for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.habilidad, public.habilidad_relacion, public.sesion_habilidad from anon;

-- ───────────────────────── grafo sin ciclos (HU-66, P-32) ─────────────────────────
-- Una conexión origen → destino crea un ciclo si ya existe un camino destino → … → origen.
create function public.validar_relacion_sin_ciclo()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    with recursive alcanzables(id) as (
      select r.destino_id from public.habilidad_relacion r where r.origen_id = new.destino_id
      union
      select r.destino_id from public.habilidad_relacion r join alcanzables a on r.origen_id = a.id
    )
    select 1 from alcanzables where id = new.origen_id
  ) or new.destino_id = new.origen_id then
    raise exception 'La conexión crea un ciclo'
      using errcode = 'P0001', hint = 'Esa conexión haría un ciclo en tu mapa';
  end if;
  return new;
end;
$$;

create trigger habilidad_relacion_validar_ciclo
  before insert or update of origen_id, destino_id on public.habilidad_relacion
  for each row execute function public.validar_relacion_sin_ciclo();

-- ───────────────────────── proyección desde el check-in (HU-65, 68) ─────────────────────────
create function public.sincronizar_sesion_habilidad()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_tipo text;
  v_en_roadmap boolean;
begin
  select tipo into v_tipo from public.habito where id = new.habito_id;
  if v_tipo is distinct from 'HABILIDAD' then
    return new;
  end if;

  if new.estado = 'NO_HECHO' or not (new.datos ? 'habilidadId') then
    delete from public.sesion_habilidad where check_in_id = new.id;
    return new;
  end if;

  select h.en_roadmap into v_en_roadmap from public.habilidad h where h.id = (new.datos ->> 'habilidadId')::uuid;

  insert into public.sesion_habilidad (user_id, check_in_id, habilidad_id, minutos, dificultad, aprendido, fuente, es_repaso, funciona, en_roadmap)
  values (
    new.user_id,
    new.id,
    (new.datos ->> 'habilidadId')::uuid,
    coalesce((new.datos ->> 'minutos')::integer, 0),
    (new.datos ->> 'dificultad')::smallint,
    nullif(btrim(new.datos ->> 'aprendido'), ''),
    new.datos ->> 'fuente',
    coalesce((new.datos ->> 'esRepaso')::boolean, false),
    new.datos ->> 'funciona',
    coalesce(v_en_roadmap, true)
  )
  on conflict (check_in_id) do update set
    habilidad_id = excluded.habilidad_id,
    minutos = excluded.minutos,
    dificultad = excluded.dificultad,
    aprendido = excluded.aprendido,
    fuente = excluded.fuente,
    es_repaso = excluded.es_repaso,
    funciona = excluded.funciona,
    en_roadmap = excluded.en_roadmap;
  return new;
end;
$$;

create trigger check_in_sincronizar_sesion_habilidad
  after insert or update of estado, datos on public.check_in
  for each row execute function public.sincronizar_sesion_habilidad();

-- ───────────────────────── comunes ─────────────────────────
create trigger habilidad_marcar_actualizado_en before update on public.habilidad for each row execute function public.marcar_actualizado_en();
create trigger sesion_habilidad_marcar_actualizado_en before update on public.sesion_habilidad for each row execute function public.marcar_actualizado_en();

create trigger habilidad_limpiar_enlaces_de_nota
  after delete on public.habilidad
  for each row execute function public.limpiar_enlaces_de_nota('HABILIDAD');
