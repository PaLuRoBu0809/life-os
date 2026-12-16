-- R1.8 · Tipo Lectura (spec 008; HU-30, 31, 69).
-- `check_in.datos` de un hábito LECTURA es la fuente: { libroId, minutos, paginaFinal, capitulo?, ideaClave?, comoLoAplico?, citas }.
-- Un trigger lo proyecta a `sesion_lectura` para leer por libro (avance e ideas por capítulo) sin recorrer todos los check-ins.
-- El % leído, los días leídos y las alertas se calculan en el código, no se guardan.

-- ───────────────────────── libro (HU-30) ─────────────────────────
create table public.libro (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  titulo text not null check (length(btrim(titulo)) between 1 and 200),
  autor text check (autor is null or length(btrim(autor)) between 1 and 120),
  paginas_total integer not null check (paginas_total between 1 and 10000),
  terminado_en date,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index libro_usuario on public.libro (user_id);

-- ───────────────────────── sesion_lectura (HU-31, 69) ─────────────────────────
create table public.sesion_lectura (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  check_in_id uuid not null unique references public.check_in on delete cascade,
  libro_id uuid not null references public.libro on delete cascade,
  minutos smallint not null check (minutos between 0 and 1440),
  pagina_final integer not null check (pagina_final >= 0),
  capitulo text check (capitulo is null or length(capitulo) <= 100),
  resumen text check (resumen is null or length(resumen) <= 1000),
  idea_aplicable text check (idea_aplicable is null or length(idea_aplicable) <= 1000),
  citas text[] not null default '{}' check (cardinality(citas) <= 10),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index sesion_lectura_libro on public.sesion_lectura (libro_id);

-- La página final no puede pasar del total del libro (la de "menor que la anterior" la valida el código, HU-31).
create function public.validar_pagina_de_lectura()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_total integer;
begin
  select paginas_total into v_total from public.libro where id = new.libro_id;
  if v_total is not null and new.pagina_final > v_total then
    raise exception 'La página final (%) pasa del total del libro (%)', new.pagina_final, v_total
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger sesion_lectura_validar_pagina
  before insert or update on public.sesion_lectura
  for each row execute function public.validar_pagina_de_lectura();

-- ───────────────────────── RLS ─────────────────────────
alter table public.libro enable row level security;
alter table public.sesion_lectura enable row level security;

create policy propietario_lee on public.libro for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.libro for insert to authenticated with check (user_id = (select auth.uid()));
create policy propietario_actualiza on public.libro for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy propietario_borra on public.libro for delete to authenticated using (user_id = (select auth.uid()));

create policy propietario_lee on public.sesion_lectura for select to authenticated using (user_id = (select auth.uid()));
create policy propietario_inserta on public.sesion_lectura for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.check_in c where c.id = check_in_id)
    and exists (select 1 from public.libro l where l.id = libro_id)
  );
create policy propietario_actualiza on public.sesion_lectura for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.check_in c where c.id = check_in_id)
    and exists (select 1 from public.libro l where l.id = libro_id)
  );
create policy propietario_borra on public.sesion_lectura for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.libro, public.sesion_lectura from anon;

-- ───────────────────────── proyección desde el check-in ─────────────────────────
-- security invoker: corre con los permisos de quien guarda el check-in, así que aplica RLS.
create function public.sincronizar_sesion_lectura()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_tipo text;
  v_libro_id uuid;
  v_pagina integer;
begin
  select tipo into v_tipo from public.habito where id = new.habito_id;
  if v_tipo is distinct from 'LECTURA' then
    return new;
  end if;

  if new.estado = 'NO_HECHO' or not (new.datos ? 'libroId') then
    delete from public.sesion_lectura where check_in_id = new.id;
    return new;
  end if;

  v_libro_id := (new.datos ->> 'libroId')::uuid;
  v_pagina := (new.datos ->> 'paginaFinal')::integer;

  insert into public.sesion_lectura (user_id, check_in_id, libro_id, minutos, pagina_final, capitulo, resumen, idea_aplicable, citas)
  values (
    new.user_id,
    new.id,
    v_libro_id,
    coalesce((new.datos ->> 'minutos')::smallint, 0),
    v_pagina,
    nullif(btrim(new.datos ->> 'capitulo'), ''),
    nullif(btrim(new.datos ->> 'ideaClave'), ''),
    nullif(btrim(new.datos ->> 'comoLoAplico'), ''),
    coalesce(array(select jsonb_array_elements_text(new.datos -> 'citas')), '{}')
  )
  on conflict (check_in_id) do update set
    libro_id = excluded.libro_id,
    minutos = excluded.minutos,
    pagina_final = excluded.pagina_final,
    capitulo = excluded.capitulo,
    resumen = excluded.resumen,
    idea_aplicable = excluded.idea_aplicable,
    citas = excluded.citas;

  -- Llegar a la última página marca el libro como terminado (se puede desmarcar en la biblioteca).
  update public.libro
     set terminado_en = coalesce(terminado_en, new.fecha)
   where id = v_libro_id and v_pagina >= paginas_total;

  return new;
end;
$$;

create trigger check_in_sincronizar_sesion_lectura
  after insert or update of estado, datos on public.check_in
  for each row execute function public.sincronizar_sesion_lectura();

-- ───────────────────────── comunes ─────────────────────────
create trigger libro_marcar_actualizado_en before update on public.libro for each row execute function public.marcar_actualizado_en();
create trigger sesion_lectura_marcar_actualizado_en before update on public.sesion_lectura for each row execute function public.marcar_actualizado_en();

-- Las notas enlazadas a un libro borrado quedan "Sin enlace" (ADR 0018).
create trigger libro_limpiar_enlaces_de_nota
  after delete on public.libro
  for each row execute function public.limpiar_enlaces_de_nota('LIBRO');
