-- E5 · docs/datos.md § Núcleo: dia y bloque (HU-HOY-01..15, ADR 0019)

create table public.dia (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  fecha date not null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'en_curso', 'cerrado')),
  energia text check (energia in ('baja', 'normal', 'alta')),
  horas_sueno numeric(3, 1) check (horas_sueno between 0 and 24),
  bloque_foco_id uuid,
  idea_aplicada boolean,
  cerrado_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint dia_uno_por_fecha unique (user_id, fecha),
  -- Para que un bloque solo pueda apuntar a un día de su mismo usuario.
  constraint dia_id_y_usuario unique (id, user_id)
);
comment on table public.dia is 'Un día del usuario. Contiene los bloques del calendario.';
comment on column public.dia.fecha is 'Día en la zona horaria del usuario.';
comment on column public.dia.estado is 'pendiente (aún no toca Comenzar mi día), en_curso o cerrado.';
comment on column public.dia.energia is 'Cómo llegó al día: baja, normal o alta. Null: no respondió. Dato de salud.';
comment on column public.dia.horas_sueno is 'Horas dormidas. Null: no respondió. Dato de salud.';
comment on column public.dia.bloque_foco_id is 'Bloque elegido como lo más importante del día. Sin llave foránea: el día puede sincronizarse antes que el bloque.';
comment on column public.dia.idea_aplicada is 'Respuesta a "¿La aplicaste?" sobre la idea fijada. Null: sin idea o sin responder.';

create table public.bloque (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  dia_id uuid not null,
  inicio timestamptz not null,
  fin timestamptz not null,
  area text not null check (area in ('gimnasio', 'proyectos', 'aprendizaje', 'lectura')),
  objeto_tipo text check (objeto_tipo in ('sesion_gym', 'tarea', 'tema', 'libro')),
  objeto_id uuid,
  estado text not null default 'planeado'
    check (estado in ('planeado', 'en_curso', 'hecho', 'parcial', 'sin_cerrar', 'movido', 'quitado')),
  resultado jsonb check (jsonb_typeof(resultado) = 'object'),
  origen text not null default 'plan' check (origen in ('plan', 'sugerencia', 'registro_rapido')),
  id_evento_google text,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint bloque_dia_del_mismo_usuario foreign key (dia_id, user_id)
    references public.dia (id, user_id) on delete cascade,
  constraint bloque_duracion check (fin > inicio and fin <= inicio + interval '24 hours'),
  constraint bloque_objeto_completo check ((objeto_tipo is null) = (objeto_id is null))
);
comment on table public.bloque is 'Unidad del calendario: un rato planeado o hecho en un área. Al tocarlo se abre la herramienta de su sección.';
comment on column public.bloque.area is 'Sección a la que pertenece. Los eventos de Google no son bloques.';
comment on column public.bloque.objeto_tipo is 'Qué se trabaja: sesion_gym, tarea, tema o libro. Null: solo el área.';
comment on column public.bloque.objeto_id is 'Id del objeto en la tabla de su sección. Sin llave foránea porque depende de objeto_tipo.';
comment on column public.bloque.estado is 'planeado, en_curso, hecho, parcial (cuenta 0,5 en la constancia), sin_cerrar, movido o quitado.';
comment on column public.bloque.resultado is 'Resumen que escribe la sección al cerrar el bloque (series, páginas, tarea). Su forma la define cada sección.';
comment on column public.bloque.origen is 'plan (armado por la persona), sugerencia (aceptada de la app) o registro_rapido (botón +).';
comment on column public.bloque.id_evento_google is 'Evento copiado en el calendario "Life OS" de Google, si está conectado.';

create index bloque_user_id_inicio_idx on public.bloque (user_id, inicio);
create index bloque_dia_id_idx on public.bloque (dia_id, user_id);

alter table public.dia enable row level security;
alter table public.bloque enable row level security;
create policy propietario on public.dia
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario on public.bloque
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.dia, public.bloque from anon, authenticated;
grant select, insert, update on public.dia, public.bloque to authenticated;
grant all on public.dia, public.bloque to service_role;

create trigger dia_conservar_mas_reciente before insert or update on public.dia
  for each row execute function public.conservar_mas_reciente();
create trigger bloque_conservar_mas_reciente before insert or update on public.bloque
  for each row execute function public.conservar_mas_reciente();
