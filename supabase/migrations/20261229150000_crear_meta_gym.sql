-- E19 · docs/datos.md § Gimnasio: metas de fuerza, constancia y físico (HU-GYM-19 a 22, 24)

alter table public.config_gym add column recordar_medidas boolean not null default true;
comment on column public.config_gym.recordar_medidas is 'Mostrar en Hoy qué toca medir: peso 3 mañanas por semana, cintura y cuello cada 2 semanas.';

create table public.meta_gym (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  tipo text not null check (tipo in ('fuerza', 'constancia', 'fisico')),
  estado text not null default 'activa' check (estado in ('activa', 'pausada', 'cerrada')),
  ejercicio_id uuid,
  inicio date not null,
  valor_inicial numeric(6, 2) check (valor_inicial >= 0),
  valor numeric(6, 2) not null check (valor > 0),
  fecha date not null,
  incluir_en_total boolean not null default true,
  niveles jsonb not null default '[]'::jsonb check (jsonb_typeof(niveles) = 'array'),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint meta_gym_fecha_despues check (fecha > inicio),
  constraint meta_gym_fuerza_con_ejercicio check ((tipo = 'fuerza') = (ejercicio_id is not null)),
  constraint meta_gym_ejercicio_del_mismo_usuario foreign key (ejercicio_id, user_id)
    references public.ejercicio (id, user_id) on delete cascade
);
comment on table public.meta_gym is 'Metas de gimnasio. Las cerradas se conservan: son su historial.';
comment on column public.meta_gym.valor is 'A dónde llegar: kg de 1RM, ciclos completos o kg de peso, según el tipo.';
comment on column public.meta_gym.valor_inicial is 'Lo mismo el día que empezó. Null: aún no se sabía.';
comment on column public.meta_gym.inicio is 'Desde cuándo se mide. Al reanudar una pausada vuelve a ser ese día.';
comment on column public.meta_gym.incluir_en_total is 'En las de fuerza, si su ejercicio suma al total de fuerza.';
comment on column public.meta_gym.niveles is 'Niveles del camino escritos a mano: lista de {fecha, valor}. Los demás se calculan.';
create index meta_gym_ejercicio_idx on public.meta_gym (ejercicio_id, user_id);

alter table public.meta_gym enable row level security;
create policy propietario on public.meta_gym for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.meta_gym from anon, authenticated;
grant select, insert, update on public.meta_gym to authenticated;
grant all on public.meta_gym to service_role;
create trigger meta_gym_conservar_mas_reciente before insert or update on public.meta_gym
  for each row execute function public.conservar_mas_reciente();

alter publication powersync add table public.meta_gym;
