-- E17 · docs/datos.md § Metas y reportes: los números de cada día, ya calculados (HU-HOY-13 a 15, ADR 0020)

create table public.resumen_dia (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  fecha date not null,
  planeados smallint not null check (planeados >= 0),
  hechos smallint not null check (hechos >= 0),
  parciales smallint not null check (parciales >= 0),
  cumplimiento smallint check (cumplimiento between 0 and 100),
  minutos integer not null check (minutos >= 0),
  areas jsonb not null default '{}'::jsonb check (jsonb_typeof(areas) = 'object'),
  version_formula smallint not null check (version_formula >= 1),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint resumen_dia_uno_por_fecha unique (user_id, fecha),
  constraint resumen_dia_no_pasa_del_plan check (hechos + parciales <= planeados),
  constraint resumen_dia_con_plan check ((cumplimiento is null) = (planeados = 0))
);
comment on table public.resumen_dia is 'Los números de un día, calculados por la app. Se rehacen cuando cambia uno de sus bloques.';
comment on column public.resumen_dia.planeados is 'Bloques del plan. No cuenta lo registrado aparte, lo movido a otro día ni lo quitado.';
comment on column public.resumen_dia.cumplimiento is '(hechos + 0,5 × parciales) ÷ planeados, en %. Null: día sin plan.';
comment on column public.resumen_dia.minutos is 'Tiempo hecho, con lo registrado fuera del plan. En proyectos y aprendizaje, un bloque que quedó sin cerrar cuenta lo planeado.';
comment on column public.resumen_dia.areas is 'Por área: planeados, hechos, parciales, minutos y resultado (texto corto de lo que se hizo).';
comment on column public.resumen_dia.version_formula is 'Sube cuando cambia la forma de calcular.';

alter table public.resumen_dia enable row level security;
create policy propietario on public.resumen_dia for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.resumen_dia from anon, authenticated;
grant select, insert, update on public.resumen_dia to authenticated;
grant all on public.resumen_dia to service_role;
create trigger resumen_dia_conservar_mas_reciente before insert or update on public.resumen_dia
  for each row execute function public.conservar_mas_reciente();

alter publication powersync add table public.resumen_dia;
