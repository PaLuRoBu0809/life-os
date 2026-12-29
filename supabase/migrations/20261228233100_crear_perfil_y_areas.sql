-- E5 · docs/datos.md § Núcleo: perfil y area_config (HU-AJU-02, 03, 12, 13, 14, 16, 17)

-- Sincronización (ADR 0017): por fila gana el `actualizado_en` más reciente, que pone el teléfono al editar.
create function public.conservar_mas_reciente()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    -- Un cambio viejo que llega tarde no pisa al nuevo.
    if new.actualizado_en < old.actualizado_en then
      return null;
    end if;
    new.creado_en := old.creado_en;
    -- Quien edita sin poner la hora (SQL, una función) la recibe. Reenviar la misma fila no cambia nada.
    if new.actualizado_en = old.actualizado_en and new is distinct from old then
      new.actualizado_en := greatest(now(), old.actualizado_en);
    end if;
  end if;
  -- Un teléfono con el reloj adelantado no puede ganar siempre.
  if new.actualizado_en > now() + interval '5 minutes' then
    new.actualizado_en := now();
  end if;
  return new;
end;
$$;
comment on function public.conservar_mas_reciente() is
  'Trigger de todas las tablas sincronizadas: descarta un cambio más viejo que el guardado y corrige horas del futuro (ADR 0017).';
revoke execute on function public.conservar_mas_reciente() from public, anon, authenticated;

create table public.perfil (
  id uuid primary key,
  user_id uuid not null unique default auth.uid() references auth.users on delete cascade,
  nombre text not null check (length(btrim(nombre)) between 1 and 60),
  zona_horaria text check (length(zona_horaria) between 1 and 64),
  hora_despertar time,
  hora_cierre time not null default '21:00',
  horario_fin_semana jsonb check (jsonb_typeof(horario_fin_semana) = 'object'),
  unidad_peso text not null default 'kg' check (unidad_peso in ('kg', 'lb')),
  formato_hora text not null default '12' check (formato_hora in ('12', '24')),
  primer_dia_semana text not null default 'lunes' check (primer_dia_semana in ('lunes', 'domingo')),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint perfil_id_es_user_id check (id = user_id)
);
comment on table public.perfil is 'Datos y preferencias de la cuenta. Una fila por usuario; se crea sola al registrarse.';
comment on column public.perfil.id is 'Igual a user_id, para que todos los teléfonos de la cuenta usen la misma fila.';
comment on column public.perfil.nombre is 'Nombre con el que saluda la app.';
comment on column public.perfil.zona_horaria is 'Zona IANA (America/Bogota) con la que se calculan los días. Null hasta que el teléfono la informe.';
comment on column public.perfil.hora_despertar is 'Hora en que empieza la línea de tiempo. Null: sin configurar.';
comment on column public.perfil.hora_cierre is 'Hora en que Hoy pasa al resumen de noche. 21:00 es una sugerencia editable.';
comment on column public.perfil.horario_fin_semana is 'Otras horas para sábado y domingo: {"hora_despertar":"08:00","hora_cierre":"22:00"}. Null: igual que entre semana.';
comment on column public.perfil.unidad_peso is 'Unidad para mostrar pesos. El dato guardado siempre está en kg.';
comment on column public.perfil.formato_hora is 'Reloj de 12 o 24 horas.';

create table public.area_config (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  area text not null check (area in ('gimnasio', 'proyectos', 'aprendizaje', 'lectura')),
  estado text not null default 'apagada' check (estado in ('activa', 'pausa', 'apagada')),
  color text check (length(color) between 1 and 20),
  pausada_desde date,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint area_config_una_por_area unique (user_id, area),
  constraint area_config_pausa_con_fecha check ((estado = 'pausa') = (pausada_desde is not null))
);
comment on table public.area_config is 'Áreas del calendario de cada usuario: cuáles usa, cuáles pausó y su color. Sin fila, el área está apagada.';
comment on column public.area_config.estado is 'activa, pausa (sus datos se guardan y no cuenta en la constancia) o apagada.';
comment on column public.area_config.color is 'Clave de un color de la paleta de la app (HU-AJU-16). Null: el color por defecto del área.';
comment on column public.area_config.pausada_desde is 'Primer día de la pausa. Solo si estado es pausa.';

alter table public.perfil enable row level security;
alter table public.area_config enable row level security;
create policy propietario on public.perfil
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario on public.area_config
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Sin delete: el cliente borra con `borrado_en`, para que el borrado también se sincronice.
revoke all on public.perfil, public.area_config from anon, authenticated;
grant select, insert, update on public.perfil, public.area_config to authenticated;
grant all on public.perfil, public.area_config to service_role;

create trigger perfil_conservar_mas_reciente before insert or update on public.perfil
  for each row execute function public.conservar_mas_reciente();
create trigger area_config_conservar_mas_reciente before insert or update on public.area_config
  for each row execute function public.conservar_mas_reciente();

-- Nombre inicial: el que mande la app o Google; si no hay, lo que va antes de la arroba.
create function public.nombre_inicial(metadatos jsonb, correo text)
returns text
language sql
immutable
set search_path = ''
as $$
  select left(coalesce(
    nullif(btrim(metadatos ->> 'nombre'), ''),
    nullif(btrim(metadatos ->> 'full_name'), ''),
    nullif(btrim(metadatos ->> 'name'), ''),
    nullif(btrim(split_part(correo, '@', 1)), ''),
    'Tú'
  ), 60);
$$;
comment on function public.nombre_inicial(jsonb, text) is 'Nombre con el que nace un perfil, a partir de los datos de registro.';
revoke execute on function public.nombre_inicial(jsonb, text) from public, anon, authenticated;

create function public.crear_perfil_al_registrarse()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- `actualizado_en` en 1970: lo que la persona ya configuró sin cuenta le gana a esta fila (HU-AJU-18).
  insert into public.perfil (id, user_id, nombre, zona_horaria, actualizado_en)
  values (
    new.id,
    new.id,
    public.nombre_inicial(new.raw_user_meta_data, new.email),
    left(nullif(btrim(new.raw_user_meta_data ->> 'zona_horaria'), ''), 64),
    'epoch'
  );
  return new;
end;
$$;
comment on function public.crear_perfil_al_registrarse() is 'Trigger de auth.users: crea el perfil de cada cuenta nueva.';
revoke execute on function public.crear_perfil_al_registrarse() from public, anon, authenticated;

create trigger al_registrarse_crear_perfil
  after insert on auth.users
  for each row execute function public.crear_perfil_al_registrarse();

-- Cuentas que ya existían antes de esta migración.
insert into public.perfil (id, user_id, nombre, actualizado_en)
select id, id, public.nombre_inicial(raw_user_meta_data, email), 'epoch' from auth.users;
