-- R1.1 · Spec 002 (núcleo de datos) · docs/datos.md › Núcleo · ADR 0004, 0011, 0013, 0017, 0018
-- Tablas que usan todos los módulos. Patrón de 20261209152412_crear_perfil.sql:
-- RLS con políticas propietario_* por auth.uid(), sin permisos para anon, enums como text + check.
-- Las referencias a filas propias (area_id, habito_id, objetivo_id) se validan en el `with check`
-- con un `exists` que pasa por la RLS de la tabla referida: no se puede colgar nada de una fila ajena.

-- ───────────────────────── area ─────────────────────────
create table public.area (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  nombre text not null check (length(btrim(nombre)) between 1 and 40),
  icono text check (icono is null or length(icono) between 1 and 40),
  color text check (color is null or length(color) between 1 and 20),
  archivada_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index area_user_id_idx on public.area (user_id);

alter table public.area enable row level security;

create policy propietario_lee on public.area
  for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.area
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy propietario_actualiza on public.area
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy propietario_borra on public.area
  for delete to authenticated using (user_id = (select auth.uid()));

-- ───────────────────────── objetivo (ADR 0017) ─────────────────────────
create table public.objetivo (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  area_id uuid not null references public.area on delete cascade,
  resultado text not null check (length(btrim(resultado)) between 1 and 200),
  horizonte text not null check (horizonte in ('DIARIO', 'SEMANAL', 'MENSUAL', 'TRIMESTRAL', 'SEMESTRAL')),
  periodo_inicio date not null,
  periodo_fin date not null,
  objetivo_padre_id uuid references public.objetivo on delete set null,
  medicion jsonb,
  cerrado_en timestamptz,
  avance_final numeric,
  archivado_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  constraint objetivo_periodo_coherente check (periodo_fin >= periodo_inicio),
  constraint objetivo_no_es_su_padre check (objetivo_padre_id is null or objetivo_padre_id <> id)
);

create index objetivo_user_horizonte_periodo_idx on public.objetivo (user_id, horizonte, periodo_inicio);
create index objetivo_padre_idx on public.objetivo (objetivo_padre_id);

alter table public.objetivo enable row level security;

create policy propietario_lee on public.objetivo
  for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.objetivo
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.area a where a.id = area_id)
  );
create policy propietario_actualiza on public.objetivo
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.area a where a.id = area_id)
  );
create policy propietario_borra on public.objetivo
  for delete to authenticated using (user_id = (select auth.uid()));

-- Orden de los horizontes: DIARIO < SEMANAL < MENSUAL < TRIMESTRAL < SEMESTRAL
create function public.orden_horizonte(horizonte text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select array_position(array['DIARIO', 'SEMANAL', 'MENSUAL', 'TRIMESTRAL', 'SEMESTRAL'], horizonte);
$$;

-- La meta padre es del mismo usuario y de un horizonte mayor (criterio 5).
-- Corre como quien inserta: si el padre es ajeno, la RLS lo oculta y se rechaza igual que si no existiera.
create function public.validar_objetivo_padre()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  horizonte_padre text;
  dueno_padre uuid;
begin
  if new.objetivo_padre_id is null then
    return new;
  end if;

  select o.horizonte, o.user_id into horizonte_padre, dueno_padre
  from public.objetivo o
  where o.id = new.objetivo_padre_id;

  if dueno_padre is null or dueno_padre <> new.user_id then
    raise exception 'La meta padre no existe'
      using errcode = 'P0001', hint = 'La meta padre no existe o no es tuya';
  end if;

  if public.orden_horizonte(horizonte_padre) <= public.orden_horizonte(new.horizonte) then
    raise exception 'Horizonte de la meta padre no válido'
      using errcode = 'P0001', hint = 'La meta padre debe tener un horizonte mayor';
  end if;

  return new;
end;
$$;

create trigger objetivo_validar_padre
  before insert or update of objetivo_padre_id, horizonte on public.objetivo
  for each row execute function public.validar_objetivo_padre();

-- ───────────────────────── habito ─────────────────────────
create table public.habito (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  area_id uuid not null references public.area on delete cascade,
  objetivo_id uuid references public.objetivo on delete set null,
  -- Mismas claves que CLAVES_DE_TIPO en web/src/features/tipos/domain/claves.ts (ADR 0011)
  tipo text not null check (tipo in (
    'FUERZA', 'ESTUDIO', 'LECTURA', 'PERSONALIZADO', 'CARDIO', 'NUTRICION',
    'PROYECTO', 'HABILIDAD', 'BIENESTAR', 'DEJAR', 'FINANZAS'
  )),
  disparador text check (disparador is null or length(disparador) <= 200),
  accion text not null check (length(btrim(accion)) between 1 and 200),
  -- 0 = domingo … 6 = sábado
  dias smallint[] not null default '{}' check (dias <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]),
  hora time,
  meta jsonb,
  nivel_por_defecto text not null default 'ESTANDAR' check (nivel_por_defecto in ('RAPIDO', 'ESTANDAR', 'PROFUNDO')),
  config jsonb not null default '{}'::jsonb,
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index habito_user_activo_idx on public.habito (user_id, activo);

alter table public.habito enable row level security;

create policy propietario_lee on public.habito
  for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.habito
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.area a where a.id = area_id)
    and (objetivo_id is null or exists (select 1 from public.objetivo o where o.id = objetivo_id))
  );
create policy propietario_actualiza on public.habito
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.area a where a.id = area_id)
    and (objetivo_id is null or exists (select 1 from public.objetivo o where o.id = objetivo_id))
  );
create policy propietario_borra on public.habito
  for delete to authenticated using (user_id = (select auth.uid()));

-- ───────────────────────── check_in (ADR 0013, P-08) ─────────────────────────
create table public.check_in (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  habito_id uuid not null references public.habito on delete cascade,
  fecha date not null,
  secuencia smallint not null default 1 check (secuencia >= 1),
  estado text not null check (estado in ('HECHO', 'PARCIAL', 'NO_HECHO')),
  -- Lista de HU-46: cansancio, tiempo, olvido, clima, sin ganas, otro
  motivo_no_hecho text check (motivo_no_hecho is null or motivo_no_hecho in (
    'CANSANCIO', 'TIEMPO', 'OLVIDO', 'CLIMA', 'SIN_GANAS', 'OTRO'
  )),
  nivel text not null default 'ESTANDAR' check (nivel in ('RAPIDO', 'ESTANDAR', 'PROFUNDO')),
  energia smallint check (energia between 1 and 5),
  esfuerzo smallint check (esfuerzo between 1 and 10),
  contexto text[] not null default '{}',
  reflexion jsonb not null default '{}'::jsonb,
  datos jsonb not null default '{}'::jsonb,
  registrado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  constraint check_in_unico_por_secuencia unique (habito_id, fecha, secuencia),
  constraint check_in_no_hecho_con_motivo check (estado <> 'NO_HECHO' or motivo_no_hecho is not null)
);

create index check_in_user_fecha_idx on public.check_in (user_id, fecha);

alter table public.check_in enable row level security;

create policy propietario_lee on public.check_in
  for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.check_in
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.habito h where h.id = habito_id)
  );
create policy propietario_actualiza on public.check_in
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.habito h where h.id = habito_id)
  );
create policy propietario_borra on public.check_in
  for delete to authenticated using (user_id = (select auth.uid()));

-- ───────────────────────── metrica_personalizada (HU-15, P-10) ─────────────────────────
create table public.metrica_personalizada (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  habito_id uuid not null references public.habito on delete cascade,
  nombre text not null check (length(btrim(nombre)) between 1 and 60),
  forma text not null check (forma in ('NUMERO', 'DURACION', 'SI_NO', 'ESCALA', 'TEXTO', 'LISTA')),
  unidad text check (unidad is null or length(unidad) <= 20),
  meta numeric,
  periodo text check (periodo is null or periodo in ('DIARIO', 'SEMANAL', 'MENSUAL')),
  direccion text check (direccion is null or direccion in ('MAS', 'MENOS', 'RANGO')),
  opciones text[] not null default '{}',
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index metrica_personalizada_habito_idx on public.metrica_personalizada (habito_id);

alter table public.metrica_personalizada enable row level security;

create policy propietario_lee on public.metrica_personalizada
  for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.metrica_personalizada
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.habito h where h.id = habito_id)
  );
create policy propietario_actualiza on public.metrica_personalizada
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.habito h where h.id = habito_id)
  );
create policy propietario_borra on public.metrica_personalizada
  for delete to authenticated using (user_id = (select auth.uid()));

-- ───────────────────────── nota (ADR 0018) ─────────────────────────
create extension if not exists unaccent with schema extensions;

-- unaccent no es inmutable: el envoltorio fija el diccionario y el esquema para poder usarlo
-- en la columna generada y en el índice (patrón conocido de PostgreSQL).
create function public.texto_busqueda(texto text)
returns text
language sql
immutable
parallel safe
strict
set search_path = ''
as $$
  select extensions.unaccent('extensions.unaccent'::regdictionary, texto);
$$;

create table public.nota (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  titulo text check (titulo is null or length(titulo) <= 200),
  idea text check (idea is null or length(idea) <= 500),
  cuerpo text,
  resumen text,
  explicalo_simple text,
  etiquetas text[] not null default '{}',
  entidad text check (entidad is null or entidad in ('CHECK_IN', 'HABITO', 'OBJETIVO', 'HABILIDAD', 'LIBRO', 'PROYECTO')),
  -- Enlace polimórfico sin clave foránea (ADR 0018): al borrar la entidad queda en nulo (trigger).
  entidad_id uuid,
  busqueda tsvector generated always as (
    to_tsvector(
      'spanish'::regconfig,
      public.texto_busqueda(coalesce(titulo, '') || ' ' || coalesce(idea, '') || ' ' || coalesce(cuerpo, ''))
    )
  ) stored,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  constraint nota_enlace_con_entidad check (entidad_id is null or entidad is not null)
);

create index nota_busqueda_idx on public.nota using gin (busqueda);
create index nota_entidad_idx on public.nota (entidad, entidad_id) where entidad_id is not null;
create index nota_user_actualizado_idx on public.nota (user_id, actualizado_en desc);

alter table public.nota enable row level security;

create policy propietario_lee on public.nota
  for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.nota
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy propietario_actualiza on public.nota
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy propietario_borra on public.nota
  for delete to authenticated using (user_id = (select auth.uid()));

-- Búsqueda (criterio 8): la consulta pasa por el mismo unaccent que el texto, así "sesión" y "sesion" son iguales.
create function public.buscar_notas(consulta text)
returns setof public.nota
language sql
stable
security invoker
set search_path = ''
as $$
  select n.*
  from public.nota n
  where n.busqueda @@ websearch_to_tsquery('spanish'::regconfig, public.texto_busqueda(consulta))
  order by ts_rank(n.busqueda, websearch_to_tsquery('spanish'::regconfig, public.texto_busqueda(consulta))) desc,
           n.actualizado_en desc;
$$;

revoke execute on function public.buscar_notas(text) from public, anon;
grant execute on function public.buscar_notas(text) to authenticated;

-- Al borrar una entidad enlazable, sus notas quedan con entidad_id nulo (criterio 9).
-- TG_ARGV[0] es el valor de nota.entidad que corresponde a la tabla.
create function public.limpiar_enlaces_de_nota()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.nota
  set entidad_id = null
  where entidad = tg_argv[0] and entidad_id = old.id;
  return old;
end;
$$;

create trigger check_in_limpiar_enlaces_de_nota
  after delete on public.check_in
  for each row execute function public.limpiar_enlaces_de_nota('CHECK_IN');
create trigger habito_limpiar_enlaces_de_nota
  after delete on public.habito
  for each row execute function public.limpiar_enlaces_de_nota('HABITO');
create trigger objetivo_limpiar_enlaces_de_nota
  after delete on public.objetivo
  for each row execute function public.limpiar_enlaces_de_nota('OBJETIVO');

-- ───────────────────────── comunes ─────────────────────────
-- actualizado_en en cada update (criterio 10)
create trigger area_marcar_actualizado_en
  before update on public.area for each row execute function public.marcar_actualizado_en();
create trigger objetivo_marcar_actualizado_en
  before update on public.objetivo for each row execute function public.marcar_actualizado_en();
create trigger habito_marcar_actualizado_en
  before update on public.habito for each row execute function public.marcar_actualizado_en();
create trigger check_in_marcar_actualizado_en
  before update on public.check_in for each row execute function public.marcar_actualizado_en();
create trigger metrica_personalizada_marcar_actualizado_en
  before update on public.metrica_personalizada for each row execute function public.marcar_actualizado_en();
create trigger nota_marcar_actualizado_en
  before update on public.nota for each row execute function public.marcar_actualizado_en();

-- Sin anon; truncate no pasa por RLS, así que tampoco para authenticated.
revoke all on public.area, public.objetivo, public.habito, public.check_in, public.metrica_personalizada, public.nota from anon;
revoke truncate on public.area, public.objetivo, public.habito, public.check_in, public.metrica_personalizada, public.nota from authenticated;

-- Realtime (HU-03): lo que se registra en un dispositivo aparece en el otro.
alter publication supabase_realtime add table public.area, public.habito, public.check_in;
