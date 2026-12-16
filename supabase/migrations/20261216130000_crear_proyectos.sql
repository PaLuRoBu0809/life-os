-- R1.14 · Tipo Proyecto ampliado (spec 012; HU-62, 63, 64; ADR 0017; P-31).
-- `check_in.datos` de un hábito PROYECTO es la fuente del check-in de construcción; un trigger lo proyecta a
-- `check_in_proyecto`. El OKR es un `objetivo` TRIMESTRAL (`medicion.tipo = 'OKR'`) con 2–4 resultados clave
-- hijos, también TRIMESTRALES (P-31). Los valores semanales de los indicadores se calculan en el código.

-- ───────────────────────── proyecto ─────────────────────────
create table public.proyecto (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  area_id uuid not null references public.area on delete cascade,
  nombre text not null check (length(btrim(nombre)) between 1 and 80),
  estado text not null default 'ACTIVO' check (estado in ('ACTIVO', 'PAUSADO', 'TERMINADO')),
  -- OKR vigente del proyecto (HU-63). Al borrar el objetivo queda sin OKR.
  okr_id uuid references public.objetivo on delete set null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index proyecto_usuario on public.proyecto (user_id);

-- ───────────────────────── check_in_proyecto (HU-62) ─────────────────────────
create table public.check_in_proyecto (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  check_in_id uuid not null unique references public.check_in on delete cascade,
  proyecto_id uuid not null references public.proyecto on delete cascade,
  avance text check (avance is null or length(avance) <= 1000),
  aprendido text check (aprendido is null or length(aprendido) <= 1000),
  bloqueos text check (bloqueos is null or length(bloqueos) <= 1000),
  siguiente_paso text check (siguiente_paso is null or length(siguiente_paso) <= 300),
  horas_profundas numeric(4, 1) not null default 0 check (horas_profundas between 0 and 24),
  acerca_meta text check (acerca_meta is null or acerca_meta in ('SI', 'PARCIAL', 'NO')),
  por_que text check (por_que is null or length(por_que) <= 300),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index check_in_proyecto_proyecto on public.check_in_proyecto (proyecto_id);

-- ───────────────────────── indicador_avance e indicador_semana (HU-64) ─────────────────────────
create table public.indicador_avance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  proyecto_id uuid not null references public.proyecto on delete cascade,
  objetivo_id uuid references public.objetivo on delete set null,
  nombre text not null check (length(btrim(nombre)) between 1 and 80),
  -- { "fuente": "HORAS_PROFUNDAS" | "DIAS_CON_AVANCE" | "ACERCA_META" | "MANUAL" } (lo valida el código)
  formula jsonb not null,
  meta numeric not null check (meta >= 0),
  direccion text not null default 'MAS' check (direccion in ('MAS', 'MENOS')),
  archivado_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index indicador_avance_proyecto on public.indicador_avance (proyecto_id);

-- Valor de la semana para indicadores con fuente MANUAL (p. ej. "conversaciones con usuarios").
create table public.indicador_semana (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  indicador_id uuid not null references public.indicador_avance on delete cascade,
  semana date not null check (extract(isodow from semana) = 1),
  valor numeric not null check (valor >= 0),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  constraint indicador_semana_unica unique (indicador_id, semana)
);

-- ───────────────────────── problema (HU-64) ─────────────────────────
create table public.problema (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  proyecto_id uuid not null references public.proyecto on delete cascade,
  indicador_id uuid references public.indicador_avance on delete set null,
  semana date not null check (extract(isodow from semana) = 1),
  descripcion text not null check (length(btrim(descripcion)) between 1 and 300),
  causa text check (causa is null or length(causa) <= 1000),
  accion text check (accion is null or length(accion) <= 1000),
  resuelto_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  -- Un indicador en rojo entra una sola vez por semana a la lista.
  constraint problema_indicador_semana unique (indicador_id, semana)
);
create index problema_proyecto on public.problema (proyecto_id);

-- ───────────────────────── RLS ─────────────────────────
alter table public.proyecto enable row level security;
alter table public.check_in_proyecto enable row level security;
alter table public.indicador_avance enable row level security;
alter table public.indicador_semana enable row level security;
alter table public.problema enable row level security;

create policy propietario_lee on public.proyecto for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.proyecto for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.area a where a.id = area_id)
    and (okr_id is null or exists (select 1 from public.objetivo o where o.id = okr_id)));
create policy propietario_actualiza on public.proyecto for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.area a where a.id = area_id)
    and (okr_id is null or exists (select 1 from public.objetivo o where o.id = okr_id)));
create policy propietario_borra on public.proyecto for delete to authenticated using (user_id = (select auth.uid()));

create policy propietario_lee on public.check_in_proyecto for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.check_in_proyecto for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.check_in c where c.id = check_in_id)
    and exists (select 1 from public.proyecto p where p.id = proyecto_id));
create policy propietario_actualiza on public.check_in_proyecto for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.check_in c where c.id = check_in_id)
    and exists (select 1 from public.proyecto p where p.id = proyecto_id));
create policy propietario_borra on public.check_in_proyecto for delete to authenticated using (user_id = (select auth.uid()));

create policy propietario_lee on public.indicador_avance for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.indicador_avance for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.proyecto p where p.id = proyecto_id)
    and (objetivo_id is null or exists (select 1 from public.objetivo o where o.id = objetivo_id)));
create policy propietario_actualiza on public.indicador_avance for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.proyecto p where p.id = proyecto_id)
    and (objetivo_id is null or exists (select 1 from public.objetivo o where o.id = objetivo_id)));
create policy propietario_borra on public.indicador_avance for delete to authenticated using (user_id = (select auth.uid()));

create policy propietario_lee on public.indicador_semana for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.indicador_semana for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.indicador_avance i where i.id = indicador_id));
create policy propietario_actualiza on public.indicador_semana for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.indicador_avance i where i.id = indicador_id));
create policy propietario_borra on public.indicador_semana for delete to authenticated using (user_id = (select auth.uid()));

create policy propietario_lee on public.problema for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.problema for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.proyecto p where p.id = proyecto_id)
    and (indicador_id is null or exists (select 1 from public.indicador_avance i where i.id = indicador_id)));
create policy propietario_actualiza on public.problema for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.proyecto p where p.id = proyecto_id)
    and (indicador_id is null or exists (select 1 from public.indicador_avance i where i.id = indicador_id)));
create policy propietario_borra on public.problema for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.proyecto, public.check_in_proyecto, public.indicador_avance, public.indicador_semana, public.problema from anon;

-- ───────────────────────── proyección desde el check-in (HU-62) ─────────────────────────
create function public.sincronizar_check_in_proyecto()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_tipo text;
begin
  select tipo into v_tipo from public.habito where id = new.habito_id;
  if v_tipo is distinct from 'PROYECTO' then
    return new;
  end if;

  if new.estado = 'NO_HECHO' or not (new.datos ? 'proyectoId') then
    delete from public.check_in_proyecto where check_in_id = new.id;
    return new;
  end if;

  insert into public.check_in_proyecto (user_id, check_in_id, proyecto_id, avance, aprendido, bloqueos, siguiente_paso, horas_profundas, acerca_meta, por_que)
  values (
    new.user_id,
    new.id,
    (new.datos ->> 'proyectoId')::uuid,
    nullif(btrim(new.datos ->> 'avance'), ''),
    nullif(btrim(new.datos ->> 'aprendido'), ''),
    nullif(btrim(new.datos ->> 'bloqueos'), ''),
    nullif(btrim(new.datos ->> 'siguientePaso'), ''),
    coalesce((new.datos ->> 'horasProfundas')::numeric, 0),
    new.datos ->> 'acercaMeta',
    nullif(btrim(new.datos ->> 'porQue'), '')
  )
  on conflict (check_in_id) do update set
    proyecto_id = excluded.proyecto_id,
    avance = excluded.avance,
    aprendido = excluded.aprendido,
    bloqueos = excluded.bloqueos,
    siguiente_paso = excluded.siguiente_paso,
    horas_profundas = excluded.horas_profundas,
    acerca_meta = excluded.acerca_meta,
    por_que = excluded.por_que;
  return new;
end;
$$;

create trigger check_in_sincronizar_check_in_proyecto
  after insert or update of estado, datos on public.check_in
  for each row execute function public.sincronizar_check_in_proyecto();

-- ───────────────────────── OKR: resultados clave del mismo horizonte (P-31) ─────────────────────────
-- Igual que en `crear_nucleo`, pero un resultado clave TRIMESTRAL puede colgar de un OKR TRIMESTRAL.
create or replace function public.validar_objetivo_padre()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  horizonte_padre text;
  dueno_padre uuid;
  tipo_padre text;
begin
  if new.objetivo_padre_id is null then
    return new;
  end if;

  select o.horizonte, o.user_id, o.medicion ->> 'tipo' into horizonte_padre, dueno_padre, tipo_padre
  from public.objetivo o
  where o.id = new.objetivo_padre_id;

  if dueno_padre is null or dueno_padre <> new.user_id then
    raise exception 'La meta padre no existe'
      using errcode = 'P0001', hint = 'La meta padre no existe o no es tuya';
  end if;

  if tipo_padre = 'OKR' and horizonte_padre = 'TRIMESTRAL' and new.horizonte = 'TRIMESTRAL' then
    return new;
  end if;

  if public.orden_horizonte(horizonte_padre) <= public.orden_horizonte(new.horizonte) then
    raise exception 'Horizonte de la meta padre no válido'
      using errcode = 'P0001', hint = 'La meta padre debe tener un horizonte mayor';
  end if;

  return new;
end;
$$;

-- ───────────────────────── comunes ─────────────────────────
create trigger proyecto_marcar_actualizado_en before update on public.proyecto for each row execute function public.marcar_actualizado_en();
create trigger check_in_proyecto_marcar_actualizado_en before update on public.check_in_proyecto for each row execute function public.marcar_actualizado_en();
create trigger indicador_avance_marcar_actualizado_en before update on public.indicador_avance for each row execute function public.marcar_actualizado_en();
create trigger indicador_semana_marcar_actualizado_en before update on public.indicador_semana for each row execute function public.marcar_actualizado_en();
create trigger problema_marcar_actualizado_en before update on public.problema for each row execute function public.marcar_actualizado_en();

create trigger proyecto_limpiar_enlaces_de_nota
  after delete on public.proyecto
  for each row execute function public.limpiar_enlaces_de_nota('PROYECTO');
