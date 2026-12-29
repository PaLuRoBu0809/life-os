-- E15 · docs/datos.md § Gimnasio: rutinas, ejercicios, ciclo y datos de partida (HU-GYM-01 a 08, HU-AJU-07)

create table public.config_gym (
  id uuid primary key,
  user_id uuid not null unique default auth.uid() references auth.users on delete cascade,
  estatura_cm numeric(4, 1) check (estatura_cm between 100 and 230),
  umbral_rir smallint not null default 3 check (umbral_rir between 1 and 4),
  asistente_cerrado boolean not null default false,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint config_gym_id_es_user_id check (id = user_id)
);
comment on table public.config_gym is 'Ajustes de Gimnasio. Una fila por usuario.';
comment on column public.config_gym.id is 'Igual a user_id, para que todos los teléfonos de la cuenta usen la misma fila.';
comment on column public.config_gym.estatura_cm is 'Con cintura y cuello da el % de grasa estimado. Null: sin responder.';
comment on column public.config_gym.umbral_rir is 'Una serie es efectiva si su RIR es menor o igual a este número. 3 es una sugerencia editable.';
comment on column public.config_gym.asistente_cerrado is 'Ya terminó o saltó los pasos de configurar Gimnasio: no vuelve a salir. Lo pendiente se deduce de los datos.';

create table public.ejercicio (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  nombre text not null check (length(btrim(nombre)) between 1 and 60),
  grupo_principal text not null,
  grupo_secundario text,
  descanso_seg smallint not null default 120 check (descanso_seg between 5 and 900),
  vibrar_descanso boolean not null default true,
  incremento_kg numeric(5, 2) not null default 2.5 check (incremento_kg > 0 and incremento_kg <= 50),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  unique (id, user_id),
  constraint ejercicio_grupo_principal check (grupo_principal in
    ('pecho', 'espalda', 'hombro', 'biceps', 'triceps', 'cuadriceps', 'femoral', 'gluteo', 'pantorrilla', 'abdomen')),
  constraint ejercicio_grupo_secundario check (grupo_secundario <> grupo_principal and grupo_secundario in
    ('pecho', 'espalda', 'hombro', 'biceps', 'triceps', 'cuadriceps', 'femoral', 'gluteo', 'pantorrilla', 'abdomen'))
);
comment on table public.ejercicio is 'Ejercicios de cada persona. Es el mismo en todas las rutinas: comparte historial, 1RM y grupo muscular.';
comment on column public.ejercicio.grupo_secundario is 'Suma media serie en el conteo de series efectivas. Null: solo el principal.';
comment on column public.ejercicio.descanso_seg is 'Descanso objetivo entre series, en segundos.';
comment on column public.ejercicio.vibrar_descanso is 'Falso: el cronómetro cuenta igual, pero no vibra al llegar al objetivo.';
comment on column public.ejercicio.incremento_kg is 'Cuánto suma o resta cada toque de − / + al registrar el peso.';

create table public.rutina (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  nombre text not null check (length(btrim(nombre)) between 1 and 40),
  color smallint not null default 0 check (color between 0 and 99),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  unique (id, user_id)
);
comment on table public.rutina is 'Plantilla editable de entreno. No guarda pesos: salen del historial de cada ejercicio.';
comment on column public.rutina.color is 'Posición en la paleta de rutinas de la app.';

create table public.rutina_ejercicio (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  rutina_id uuid not null,
  ejercicio_id uuid not null,
  orden smallint not null check (orden >= 1),
  series smallint not null default 3 check (series between 1 and 20),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint rutina_ejercicio_rutina_del_mismo_usuario foreign key (rutina_id, user_id)
    references public.rutina (id, user_id) on delete cascade,
  constraint rutina_ejercicio_ejercicio_del_mismo_usuario foreign key (ejercicio_id, user_id)
    references public.ejercicio (id, user_id) on delete cascade
);
comment on table public.rutina_ejercicio is 'Qué ejercicios tiene cada rutina, en qué orden y con cuántas series.';
comment on column public.rutina_ejercicio.orden is 'Posición en la rutina, desde 1.';
create index rutina_ejercicio_rutina_idx on public.rutina_ejercicio (rutina_id, user_id);
create index rutina_ejercicio_ejercicio_idx on public.rutina_ejercicio (ejercicio_id, user_id);

create table public.ciclo (
  id uuid primary key,
  user_id uuid not null unique default auth.uid() references auth.users on delete cascade,
  pasos jsonb not null default '[]' check (jsonb_typeof(pasos) = 'array' and jsonb_array_length(pasos) <= 60),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint ciclo_id_es_user_id check (id = user_id)
);
comment on table public.ciclo is 'Orden en que se repiten las rutinas y los descansos. Una fila por usuario.';
comment on column public.ciclo.pasos is 'Un elemento por día: el id de la rutina, o null si es Descanso. Va en una sola fila para que dos teléfonos no mezclen dos ciclos.';

create table public.ciclo_dia (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  fecha date not null,
  vuelta integer not null check (vuelta >= 1),
  orden smallint not null check (orden >= 1),
  total smallint not null check (total >= orden),
  rutina_id uuid,
  estado text not null default 'previsto' check (estado in ('previsto', 'hecho', 'faltado', 'saltado')),
  recupera date,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint ciclo_dia_uno_por_fecha unique (user_id, fecha),
  constraint ciclo_dia_recupera_antes check (recupera < fecha),
  constraint ciclo_dia_rutina_del_mismo_usuario foreign key (rutina_id, user_id)
    references public.rutina (id, user_id) on delete cascade
);
comment on table public.ciclo_dia is 'Días del ciclo que la persona fijó: dónde empezó, qué hizo y qué decidió al faltar. Los demás se calculan desde el anterior.';
comment on column public.ciclo_dia.vuelta is 'Número de ciclo, desde 1. Cambia al volver al primer paso o al rehacer el ciclo.';
comment on column public.ciclo_dia.orden is 'Paso del ciclo que tocó ese día.';
comment on column public.ciclo_dia.total is 'Cuántos pasos tenía el ciclo ese día.';
comment on column public.ciclo_dia.rutina_id is 'Lo que se hace ese día; puede ser distinta a la del paso si se cambió solo por hoy. Null: Descanso.';
comment on column public.ciclo_dia.estado is 'previsto, hecho, faltado (se decidió recuperarla o correr el ciclo) o saltado. Un previsto pasado con rutina es una falta sin decidir.';
comment on column public.ciclo_dia.recupera is 'Fecha del entreno faltado que se hace este día en lugar de un descanso.';
create index ciclo_dia_rutina_idx on public.ciclo_dia (rutina_id, user_id);

create table public.fase_gym (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  fecha date not null,
  fase text not null check (fase in ('volumen', 'definicion', 'mantenimiento')),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint fase_gym_una_por_fecha unique (user_id, fecha)
);
comment on table public.fase_gym is 'Desde qué fecha rige cada fase. La actual es la más reciente; las anteriores son el historial.';

create table public.medida_cuerpo (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  fecha date not null,
  peso_kg numeric(5, 2) check (peso_kg between 30 and 300),
  cintura_cm numeric(4, 1) check (cintura_cm between 40 and 200),
  cuello_cm numeric(4, 1) check (cuello_cm between 20 and 70),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint medida_cuerpo_una_por_fecha unique (user_id, fecha)
);
comment on table public.medida_cuerpo is 'Medidas del cuerpo, una fila por día. Datos de salud (RNF-13). El % de grasa se calcula, no se guarda.';
comment on column public.medida_cuerpo.cintura_cm is 'A la altura del ombligo.';
comment on column public.medida_cuerpo.cuello_cm is 'Bajo la nuez.';

alter table public.config_gym enable row level security;
alter table public.ejercicio enable row level security;
alter table public.rutina enable row level security;
alter table public.rutina_ejercicio enable row level security;
alter table public.ciclo enable row level security;
alter table public.ciclo_dia enable row level security;
alter table public.fase_gym enable row level security;
alter table public.medida_cuerpo enable row level security;

create policy propietario on public.config_gym for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario on public.ejercicio for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario on public.rutina for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario on public.rutina_ejercicio for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario on public.ciclo for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario on public.ciclo_dia for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario on public.fase_gym for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario on public.medida_cuerpo for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

do $$
declare
  tabla text;
begin
  foreach tabla in array array['config_gym', 'ejercicio', 'rutina', 'rutina_ejercicio', 'ciclo', 'ciclo_dia', 'fase_gym', 'medida_cuerpo']
  loop
    execute format('revoke all on public.%I from anon, authenticated', tabla);
    execute format('grant select, insert, update on public.%I to authenticated', tabla);
    execute format('grant all on public.%I to service_role', tabla);
    execute format('create trigger %I before insert or update on public.%I for each row execute function public.conservar_mas_reciente()', tabla || '_conservar_mas_reciente', tabla);
  end loop;
end;
$$;

alter publication powersync add table public.config_gym, public.ejercicio, public.rutina,
  public.rutina_ejercicio, public.ciclo, public.ciclo_dia, public.fase_gym, public.medida_cuerpo;
