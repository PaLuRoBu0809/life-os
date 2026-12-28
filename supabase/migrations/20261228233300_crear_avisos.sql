-- E5 · docs/datos.md § Núcleo: aviso y config_avisos (HU-HOY-18, 19, 20, HU-AJU-19, ADR 0018)

create table public.aviso (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  grupo text not null check (grupo in ('para_actuar', 'logros')),
  tipo text not null check (length(tipo) between 1 and 40),
  texto text not null check (length(btrim(texto)) between 1 and 300),
  ruta text check (length(ruta) between 1 and 200),
  visto_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz
);
comment on table public.aviso is 'Bandeja de avisos. Nada de esta tabla suena: aquí llega lo que pasó del límite, cayó en silencio o es un logro.';
comment on column public.aviso.grupo is 'para_actuar (se resuelve en una pantalla) o logros (logros y resúmenes).';
comment on column public.aviso.tipo is 'Qué lo generó, por ejemplo recordatorio_bloque o cambio_reemplazado.';
comment on column public.aviso.ruta is 'Pantalla de la app donde se resuelve. Null: solo informa.';
comment on column public.aviso.visto_en is 'Cuándo se marcó como visto. Los vistos se borran a los 30 días.';

create index aviso_user_id_creado_en_idx on public.aviso (user_id, creado_en desc);

create table public.config_avisos (
  id uuid primary key,
  user_id uuid not null unique default auth.uid() references auth.users on delete cascade,
  tipos jsonb not null default '{}' check (jsonb_typeof(tipos) = 'object'),
  anticipacion_min smallint not null default 5 check (anticipacion_min between 0 and 120),
  limite_diario smallint not null default 5 check (limite_diario between 0 and 50),
  silencio_desde time not null default '22:00',
  silencio_hasta time not null default '06:00',
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  borrado_en timestamptz,
  constraint config_avisos_id_es_user_id check (id = user_id)
);
comment on table public.config_avisos is 'Ajustes de avisos. Una fila por usuario; sin fila rigen los valores por defecto.';
comment on column public.config_avisos.id is 'Igual a user_id, para que todos los teléfonos de la cuenta usen la misma fila.';
comment on column public.config_avisos.tipos is 'Tipos de aviso cambiados por la persona, por ejemplo {"lectura":{"activo":true,"hora":"20:00"}}. Los que faltan siguen encendidos.';
comment on column public.config_avisos.anticipacion_min is 'Minutos antes de un bloque en que suena su recordatorio.';
comment on column public.config_avisos.limite_diario is 'Cuántos recordatorios pueden sonar al día. El resto va a la bandeja.';
comment on column public.config_avisos.silencio_desde is 'Inicio del silencio. Si es mayor que silencio_hasta, el silencio cruza la medianoche.';

alter table public.aviso enable row level security;
alter table public.config_avisos enable row level security;
create policy propietario on public.aviso
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario on public.config_avisos
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.aviso, public.config_avisos from anon, authenticated;
grant select, insert, update on public.aviso, public.config_avisos to authenticated;
grant all on public.aviso, public.config_avisos to service_role;

create trigger aviso_conservar_mas_reciente before insert or update on public.aviso
  for each row execute function public.conservar_mas_reciente();
create trigger config_avisos_conservar_mas_reciente before insert or update on public.config_avisos
  for each row execute function public.conservar_mas_reciente();
