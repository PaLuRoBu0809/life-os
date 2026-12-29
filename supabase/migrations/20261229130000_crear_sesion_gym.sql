-- E16 · docs/datos.md § Gimnasio: sesión, sus ejercicios y sus series (HU-GYM-10 a 18)

alter table public.bloque add constraint bloque_id_y_dueno unique (id, user_id);

create table public.sesion_gym (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  bloque_id uuid not null,
  rutina_id uuid,
  inicio timestamptz not null,
  fin timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  unique (id, user_id),
  constraint sesion_gym_una_por_bloque unique (bloque_id),
  constraint sesion_gym_termina_despues check (fin >= inicio),
  constraint sesion_gym_bloque_del_mismo_usuario foreign key (bloque_id, user_id)
    references public.bloque (id, user_id) on delete cascade,
  constraint sesion_gym_rutina_del_mismo_usuario foreign key (rutina_id, user_id)
    references public.rutina (id, user_id) on delete set null (rutina_id)
);
comment on table public.sesion_gym is 'Un entreno: el detalle de un bloque de gimnasio. Su id se calcula con el del bloque.';
comment on column public.sesion_gym.fin is 'Null: sigue en curso, o se abrió y se descartó sin series.';
create index sesion_gym_rutina_idx on public.sesion_gym (rutina_id, user_id);
create index sesion_gym_inicio_idx on public.sesion_gym (user_id, inicio desc);

create table public.sesion_ejercicio (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  sesion_id uuid not null,
  ejercicio_id uuid not null,
  orden smallint not null check (orden >= 1),
  series smallint not null check (series between 1 and 20),
  terminado boolean not null default false,
  objetivo_peso_kg numeric(6, 2) check (objetivo_peso_kg between 0 and 999),
  objetivo_reps smallint check (objetivo_reps between 1 and 100),
  objetivo_rir smallint check (objetivo_rir between 0 and 5),
  proximo_peso_kg numeric(6, 2) check (proximo_peso_kg between 0 and 999),
  proximo_reps smallint check (proximo_reps between 1 and 100),
  proximo_rir smallint check (proximo_rir between 0 and 5),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint sesion_ejercicio_uno_por_sesion unique (sesion_id, ejercicio_id),
  constraint sesion_ejercicio_objetivo_completo check
    (num_nulls(objetivo_peso_kg, objetivo_reps, objetivo_rir) in (0, 3)),
  constraint sesion_ejercicio_proximo_completo check
    (num_nulls(proximo_peso_kg, proximo_reps, proximo_rir) in (0, 3)),
  constraint sesion_ejercicio_sesion_del_mismo_usuario foreign key (sesion_id, user_id)
    references public.sesion_gym (id, user_id) on delete cascade,
  constraint sesion_ejercicio_ejercicio_del_mismo_usuario foreign key (ejercicio_id, user_id)
    references public.ejercicio (id, user_id) on delete cascade
);
comment on table public.sesion_ejercicio is 'Copia de los ejercicios de la rutina al empezar, con los de "solo por hoy". Editar la rutina no cambia sesiones pasadas.';
comment on column public.sesion_ejercicio.series is 'Cuántas series estaban previstas.';
comment on column public.sesion_ejercicio.terminado is 'La persona tocó Terminar ejercicio. Sin series al cerrar la sesión, quedó saltado.';
comment on column public.sesion_ejercicio.objetivo_peso_kg is 'Lo que se dejó la vez anterior para hoy. Null: sin objetivo. 0: peso corporal.';
comment on column public.sesion_ejercicio.proximo_peso_kg is 'Lo que se deja para la próxima vez. Null: se precarga lo de hoy.';
create index sesion_ejercicio_ejercicio_idx on public.sesion_ejercicio (ejercicio_id, user_id);

create table public.serie (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  sesion_id uuid not null,
  ejercicio_id uuid not null,
  hecha_en timestamptz not null,
  peso_kg numeric(6, 2) not null check (peso_kg between 0 and 999),
  reps smallint not null check (reps between 1 and 100),
  rir smallint not null check (rir between 0 and 5),
  descanso_seg smallint check (descanso_seg between 0 and 3600),
  uno_rm_estimado numeric(6, 1) check (uno_rm_estimado > 0),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint serie_sesion_del_mismo_usuario foreign key (sesion_id, user_id)
    references public.sesion_gym (id, user_id) on delete cascade,
  constraint serie_ejercicio_del_mismo_usuario foreign key (ejercicio_id, user_id)
    references public.ejercicio (id, user_id) on delete cascade
);
comment on table public.serie is 'Una serie hecha. Su número sale del orden de hecha_en dentro de la sesión y el ejercicio.';
comment on column public.serie.peso_kg is '0: peso corporal.';
comment on column public.serie.rir is 'Repeticiones que quedaron en reserva. 0: al fallo. 5: cinco o más.';
comment on column public.serie.descanso_seg is 'Descanso real después de esta serie, hasta guardar la siguiente. Null: fue la última o pasó más de una hora.';
comment on column public.serie.uno_rm_estimado is 'peso × (1 + (reps + rir) / 30). Null: reps + rir pasa de 12, o es peso corporal.';
create index serie_sesion_idx on public.serie (sesion_id, user_id);
create index serie_ejercicio_idx on public.serie (ejercicio_id, user_id);

alter table public.sesion_gym enable row level security;
alter table public.sesion_ejercicio enable row level security;
alter table public.serie enable row level security;

create policy propietario on public.sesion_gym for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario on public.sesion_ejercicio for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario on public.serie for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

do $$
declare
  tabla text;
begin
  foreach tabla in array array['sesion_gym', 'sesion_ejercicio', 'serie']
  loop
    execute format('revoke all on public.%I from anon, authenticated', tabla);
    execute format('grant select, insert, update on public.%I to authenticated', tabla);
    execute format('grant all on public.%I to service_role', tabla);
    execute format('create trigger %I before insert or update on public.%I for each row execute function public.conservar_mas_reciente()', tabla || '_conservar_mas_reciente', tabla);
  end loop;
end;
$$;

alter publication powersync add table public.sesion_gym, public.sesion_ejercicio, public.serie;
