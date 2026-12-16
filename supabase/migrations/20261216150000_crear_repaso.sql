-- R1.16 · Repaso por pregunta con FSRS (spec 014; HU-75, 56, 27, 67; ADR 0014, ADR 0020; P-29).
-- Preguntas propias desde las notas (origen PROPIA, aprobadas al guardar), su estado FSRS en `repaso` y cada
-- respuesta en `registro_repaso`, que da la retención de 28 días por habilidad (P-29). El estado FSRS lo
-- calcula `ts-fsrs` en el código; la base solo lo guarda. `tema_id`, `fragmento_id` y `cita` llegan con
-- Estudio y las preguntas de IA (aplazados, ADR 0015).

-- ───────────────────────── pregunta ─────────────────────────
create table public.pregunta (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  nota_id uuid references public.nota on delete set null,
  habilidad_id uuid references public.habilidad on delete set null,
  enunciado text not null check (length(btrim(enunciado)) between 1 and 500),
  respuesta text not null check (length(btrim(respuesta)) between 1 and 2000),
  origen text not null default 'PROPIA' check (origen in ('PROPIA', 'IA', 'FALLADA')),
  -- Las propias entran aprobadas; las de IA esperan confirmación (P4, HU-75).
  estado text not null default 'APROBADA' check (estado in ('PENDIENTE', 'APROBADA', 'DESCARTADA')),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index pregunta_usuario on public.pregunta (user_id);
create index pregunta_nota on public.pregunta (nota_id);
create index pregunta_habilidad on public.pregunta (habilidad_id);

-- ───────────────────────── repaso (estado FSRS, HU-56) ─────────────────────────
create table public.repaso (
  pregunta_id uuid primary key references public.pregunta on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  -- Tarjeta de ts-fsrs serializada; null = pregunta nueva sin responder.
  estado_fsrs jsonb,
  vence_en timestamptz not null default now(),
  ultima_calificacion smallint check (ultima_calificacion is null or ultima_calificacion between 1 and 4),
  actualizado_en timestamptz not null default now()
);
create index repaso_vence on public.repaso (user_id, vence_en);

-- ───────────────────────── registro_repaso (historial, P-29) ─────────────────────────
create table public.registro_repaso (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  pregunta_id uuid not null references public.pregunta on delete cascade,
  -- 1 Otra vez, 2 Difícil, 3 Bien, 4 Fácil (Rating de FSRS).
  calificacion smallint not null check (calificacion between 1 and 4),
  -- Fecha local del repaso, para la ventana de 28 días.
  fecha date not null,
  respondido_en timestamptz not null default now()
);
create index registro_repaso_pregunta on public.registro_repaso (pregunta_id, fecha);

-- ───────────────────────── RLS ─────────────────────────
alter table public.pregunta enable row level security;
alter table public.repaso enable row level security;
alter table public.registro_repaso enable row level security;

create policy propietario_lee on public.pregunta for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.pregunta for insert to authenticated
  with check (user_id = (select auth.uid())
    and (nota_id is null or exists (select 1 from public.nota n where n.id = nota_id))
    and (habilidad_id is null or exists (select 1 from public.habilidad h where h.id = habilidad_id)));
create policy propietario_actualiza on public.pregunta for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and (nota_id is null or exists (select 1 from public.nota n where n.id = nota_id))
    and (habilidad_id is null or exists (select 1 from public.habilidad h where h.id = habilidad_id)));
create policy propietario_borra on public.pregunta for delete to authenticated using (user_id = (select auth.uid()));

create policy propietario_lee on public.repaso for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.repaso for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.pregunta p where p.id = pregunta_id));
create policy propietario_actualiza on public.repaso for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.pregunta p where p.id = pregunta_id));
create policy propietario_borra on public.repaso for delete to authenticated using (user_id = (select auth.uid()));

create policy propietario_lee on public.registro_repaso for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.registro_repaso for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.pregunta p where p.id = pregunta_id));
create policy propietario_actualiza on public.registro_repaso for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.pregunta p where p.id = pregunta_id));
create policy propietario_borra on public.registro_repaso for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.pregunta, public.repaso, public.registro_repaso from anon;

-- ───────────────────────── cada pregunta nace con su repaso ─────────────────────────
create function public.crear_repaso_de_pregunta()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  insert into public.repaso (pregunta_id, user_id) values (new.id, new.user_id);
  return new;
end;
$$;

create trigger pregunta_crear_repaso
  after insert on public.pregunta
  for each row execute function public.crear_repaso_de_pregunta();

-- ───────────────────────── responder: estado nuevo + historial, todo o nada ─────────────────────────
create function public.responder_repaso(p_pregunta_id uuid, p_calificacion smallint, p_estado_fsrs jsonb, p_vence_en timestamptz, p_fecha date)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  update public.repaso
  set estado_fsrs = p_estado_fsrs, vence_en = p_vence_en, ultima_calificacion = p_calificacion
  where pregunta_id = p_pregunta_id;
  if not found then
    raise exception 'El repaso no existe'
      using errcode = 'P0002', hint = 'La pregunta no existe o no es tuya';
  end if;

  insert into public.registro_repaso (pregunta_id, calificacion, fecha)
  values (p_pregunta_id, p_calificacion, p_fecha);
end;
$$;

revoke execute on function public.responder_repaso(uuid, smallint, jsonb, timestamptz, date) from public, anon;
grant execute on function public.responder_repaso(uuid, smallint, jsonb, timestamptz, date) to authenticated;

-- ───────────────────────── comunes ─────────────────────────
create trigger pregunta_marcar_actualizado_en before update on public.pregunta for each row execute function public.marcar_actualizado_en();
create trigger repaso_marcar_actualizado_en before update on public.repaso for each row execute function public.marcar_actualizado_en();
