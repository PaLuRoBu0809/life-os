-- R1.11 · Recordatorios Web Push (spec 011; HU-09, 10; ADR 0005; RNF-07).
-- pg_cron llama cada minuto a la Edge Function `recordatorios` con pg_net. La URL y la llave salen de Vault
-- (secretos `recordatorios_url` y `recordatorios_llave`): sin ellos no se llama a nada. Ningún secreto vive aquí.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- ───────────────────────── suscripcion_push ─────────────────────────
create table public.suscripcion_push (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  endpoint text not null unique check (endpoint like 'https://%' and length(endpoint) <= 1000),
  p256dh text not null check (length(p256dh) between 1 and 200),
  auth text not null check (length(auth) between 1 and 100),
  dispositivo text check (dispositivo is null or length(dispositivo) <= 120),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index suscripcion_push_usuario on public.suscripcion_push (user_id);

-- ───────────────────────── envio_notificacion (RNF-07) ─────────────────────────
-- La escribe solo la Edge Function (service_role). Una fila por hábito y día local: evita duplicados.
create table public.envio_notificacion (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  habito_id uuid references public.habito on delete set null,
  fecha_local date not null,
  programado_para timestamptz not null,
  enviado_en timestamptz,
  resultado text not null check (resultado in ('ENVIADO', 'SIN_SUSCRIPCION', 'FALLO', 'LIMITE', 'SILENCIO')),
  creado_en timestamptz not null default now()
);
create unique index envio_notificacion_habito_dia on public.envio_notificacion (habito_id, fecha_local) where habito_id is not null;
create index envio_notificacion_usuario_dia on public.envio_notificacion (user_id, fecha_local);

-- ───────────────────────── RLS ─────────────────────────
alter table public.suscripcion_push enable row level security;
alter table public.envio_notificacion enable row level security;

create policy propietario_lee on public.suscripcion_push for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.suscripcion_push for insert to authenticated with check (user_id = (select auth.uid()));
create policy propietario_actualiza on public.suscripcion_push for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario_borra on public.suscripcion_push for delete to authenticated using (user_id = (select auth.uid()));

-- El usuario solo lee sus envíos; insertar y actualizar es cosa de la Edge Function (service_role salta RLS).
create policy propietario_lee on public.envio_notificacion for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.suscripcion_push, public.envio_notificacion from anon;
revoke insert, update, delete, truncate on public.envio_notificacion from authenticated;

create trigger suscripcion_push_marcar_actualizado_en
  before update on public.suscripcion_push for each row execute function public.marcar_actualizado_en();

-- ───────────────────────── cron ─────────────────────────
-- security definer: lee Vault, que no está al alcance de authenticated. Solo la ejecuta el cron (postgres).
create function public.invocar_recordatorios()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_llave text;
begin
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'recordatorios_url';
  select decrypted_secret into v_llave from vault.decrypted_secrets where name = 'recordatorios_llave';
  if v_url is null or v_llave is null then
    return;
  end if;
  perform net.http_post(
    url := v_url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_llave),
    body := '{}'::jsonb,
    timeout_milliseconds := 10000
  );
end;
$$;
revoke execute on function public.invocar_recordatorios() from public, anon, authenticated;

select cron.schedule('recordatorios', '* * * * *', 'select public.invocar_recordatorios()');
