-- R1.6 · Tipo Fuerza con plan escrito (spec 005; HU-19, 20, 50, 58, 59, 60; P-09, P-18; ADR 0004).
-- Volumen, 1RM y diferencias con el plan se calculan en el código, no se guardan.

-- ───────────────────────── ejercicio (HU-19, 59, 60) ─────────────────────────
create table public.ejercicio (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  nombre text not null check (length(btrim(nombre)) between 1 and 60),
  grupo_muscular text not null check (grupo_muscular in ('PECHO', 'ESPALDA', 'PIERNA', 'GLUTEO', 'HOMBRO', 'BRAZO', 'CORE', 'OTRO')),
  reps_min smallint not null default 6 check (reps_min between 1 and 100),
  reps_max smallint not null default 12 check (reps_max between 1 and 100),
  incremento_kg numeric(4, 2) not null default 2.5 check (incremento_kg > 0),
  descanso_segundos smallint not null default 150 check (descanso_segundos between 0 and 1800),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  constraint ejercicio_rango_valido check (reps_max >= reps_min)
);
create index ejercicio_usuario on public.ejercicio (user_id);

-- ───────────────────────── rutina y ejercicio_rutina (HU-19) ─────────────────────────
create table public.rutina (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  nombre text not null check (length(btrim(nombre)) between 1 and 60),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index rutina_usuario on public.rutina (user_id);

create table public.ejercicio_rutina (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  rutina_id uuid not null references public.rutina on delete cascade,
  ejercicio_id uuid not null references public.ejercicio on delete cascade,
  orden smallint not null check (orden >= 0),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  constraint ejercicio_rutina_orden_unico unique (rutina_id, orden) deferrable initially deferred
);
create index ejercicio_rutina_ejercicio on public.ejercicio_rutina (ejercicio_id);

-- ───────────────────────── serie (HU-20, 60) ─────────────────────────
create table public.serie (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  check_in_id uuid not null references public.check_in on delete cascade,
  ejercicio_id uuid not null references public.ejercicio on delete cascade,
  orden smallint not null check (orden >= 0),
  peso_kg numeric(6, 2) not null check (peso_kg >= 0),
  repeticiones smallint not null check (repeticiones > 0),
  rir smallint check (rir between 0 and 10),
  descanso_segundos smallint check (descanso_segundos >= 0),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index serie_check_in on public.serie (check_in_id);
create index serie_ejercicio on public.serie (user_id, ejercicio_id);

-- ───────────────────────── plan_ejercicio (HU-58, 59) ─────────────────────────
-- Plan vigente de (ejercicio, rutina) = el más reciente con usado_en_check_in_id nulo.
create table public.plan_ejercicio (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  ejercicio_id uuid not null references public.ejercicio on delete cascade,
  rutina_id uuid not null references public.rutina on delete cascade,
  peso_kg numeric(6, 2) not null check (peso_kg > 0),
  repeticiones smallint not null check (repeticiones > 0),
  origen text not null check (origen in ('USUARIO', 'PROPUESTA_CONFIRMADA')),
  usado_en_check_in_id uuid references public.check_in on delete set null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index plan_ejercicio_vigente on public.plan_ejercicio (rutina_id, ejercicio_id, creado_en desc) where usado_en_check_in_id is null;

-- ───────────────────────── RLS (patrón de spec 002) ─────────────────────────
alter table public.ejercicio enable row level security;
alter table public.rutina enable row level security;
alter table public.ejercicio_rutina enable row level security;
alter table public.serie enable row level security;
alter table public.plan_ejercicio enable row level security;

create policy propietario_lee on public.ejercicio for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.ejercicio for insert to authenticated with check (user_id = (select auth.uid()));
create policy propietario_actualiza on public.ejercicio for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario_borra on public.ejercicio for delete to authenticated using (user_id = (select auth.uid()));

create policy propietario_lee on public.rutina for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.rutina for insert to authenticated with check (user_id = (select auth.uid()));
create policy propietario_actualiza on public.rutina for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario_borra on public.rutina for delete to authenticated using (user_id = (select auth.uid()));

create policy propietario_lee on public.ejercicio_rutina for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.ejercicio_rutina for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.rutina r where r.id = rutina_id)
    and exists (select 1 from public.ejercicio e where e.id = ejercicio_id)
  );
create policy propietario_actualiza on public.ejercicio_rutina for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.rutina r where r.id = rutina_id)
    and exists (select 1 from public.ejercicio e where e.id = ejercicio_id)
  );
create policy propietario_borra on public.ejercicio_rutina for delete to authenticated using (user_id = (select auth.uid()));

create policy propietario_lee on public.serie for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.serie for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.check_in c where c.id = check_in_id)
    and exists (select 1 from public.ejercicio e where e.id = ejercicio_id)
  );
create policy propietario_actualiza on public.serie for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.check_in c where c.id = check_in_id)
    and exists (select 1 from public.ejercicio e where e.id = ejercicio_id)
  );
create policy propietario_borra on public.serie for delete to authenticated using (user_id = (select auth.uid()));

create policy propietario_lee on public.plan_ejercicio for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.plan_ejercicio for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.rutina r where r.id = rutina_id)
    and exists (select 1 from public.ejercicio e where e.id = ejercicio_id)
    and (usado_en_check_in_id is null or exists (select 1 from public.check_in c where c.id = usado_en_check_in_id))
  );
create policy propietario_actualiza on public.plan_ejercicio for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.rutina r where r.id = rutina_id)
    and exists (select 1 from public.ejercicio e where e.id = ejercicio_id)
    and (usado_en_check_in_id is null or exists (select 1 from public.check_in c where c.id = usado_en_check_in_id))
  );
create policy propietario_borra on public.plan_ejercicio for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.ejercicio, public.rutina, public.ejercicio_rutina, public.serie, public.plan_ejercicio from anon;
revoke truncate on public.ejercicio, public.rutina, public.ejercicio_rutina, public.serie, public.plan_ejercicio from authenticated;

create trigger ejercicio_marcar_actualizado_en before update on public.ejercicio for each row execute function public.marcar_actualizado_en();
create trigger rutina_marcar_actualizado_en before update on public.rutina for each row execute function public.marcar_actualizado_en();
create trigger ejercicio_rutina_marcar_actualizado_en before update on public.ejercicio_rutina for each row execute function public.marcar_actualizado_en();
create trigger serie_marcar_actualizado_en before update on public.serie for each row execute function public.marcar_actualizado_en();
create trigger plan_ejercicio_marcar_actualizado_en before update on public.plan_ejercicio for each row execute function public.marcar_actualizado_en();

-- ───────────────────────── guardar_sesion_fuerza (spec 005) ─────────────────────────
-- Guarda la sesión completa o nada: check-in del día (crea o reemplaza), sus series,
-- marca los planes usados y crea los planes confirmados. security invoker: aplica RLS.
create function public.guardar_sesion_fuerza(sesion jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_check_in_id uuid;
  v_rutina_id uuid := (sesion -> 'datos' ->> 'rutinaId')::uuid;
begin
  insert into public.check_in (id, habito_id, fecha, secuencia, nivel, estado, energia, esfuerzo, contexto, reflexion, datos, registrado_en)
  values (
    coalesce((sesion ->> 'checkInId')::uuid, gen_random_uuid()),
    (sesion ->> 'habitoId')::uuid,
    (sesion ->> 'fecha')::date,
    1,
    sesion ->> 'nivel',
    sesion ->> 'estado',
    (sesion ->> 'energia')::smallint,
    (sesion ->> 'esfuerzo')::smallint,
    '{}',
    coalesce(sesion -> 'reflexion', '{}'),
    sesion -> 'datos',
    now()
  )
  on conflict (habito_id, fecha, secuencia) do update set
    nivel = excluded.nivel,
    estado = excluded.estado,
    motivo_no_hecho = null,
    energia = excluded.energia,
    esfuerzo = excluded.esfuerzo,
    reflexion = excluded.reflexion,
    datos = excluded.datos,
    registrado_en = excluded.registrado_en
  returning id into v_check_in_id;

  delete from public.serie where check_in_id = v_check_in_id;

  insert into public.serie (id, check_in_id, ejercicio_id, orden, peso_kg, repeticiones, rir, descanso_segundos)
  select
    coalesce((s ->> 'id')::uuid, gen_random_uuid()),
    v_check_in_id,
    (s ->> 'ejercicioId')::uuid,
    (s ->> 'orden')::smallint,
    (s ->> 'pesoKg')::numeric,
    (s ->> 'repeticiones')::smallint,
    (s ->> 'rir')::smallint,
    (s ->> 'descansoSegundos')::smallint
  from jsonb_array_elements(coalesce(sesion -> 'series', '[]')) as s;

  update public.plan_ejercicio
     set usado_en_check_in_id = v_check_in_id
   where id in (select (p #>> '{}')::uuid from jsonb_array_elements(coalesce(sesion -> 'planesUsados', '[]')) as p);

  insert into public.plan_ejercicio (id, ejercicio_id, rutina_id, peso_kg, repeticiones, origen)
  select
    coalesce((p ->> 'id')::uuid, gen_random_uuid()),
    (p ->> 'ejercicioId')::uuid,
    v_rutina_id,
    (p ->> 'pesoKg')::numeric,
    (p ->> 'repeticiones')::smallint,
    p ->> 'origen'
  from jsonb_array_elements(coalesce(sesion -> 'planesNuevos', '[]')) as p;

  return v_check_in_id;
end;
$$;

revoke execute on function public.guardar_sesion_fuerza(jsonb) from public, anon;
grant execute on function public.guardar_sesion_fuerza(jsonb) to authenticated;
