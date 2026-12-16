-- R1.5 · Tipo Personalizado (HU-15, P-10, spec 003 segunda entrega).
-- Una métrica puede ser la principal del hábito (su KPI en Hoy), tener rango (dirección RANGO) y un orden.

alter table public.metrica_personalizada
  add column principal boolean not null default false,
  add column rango_min numeric,
  add column rango_max numeric,
  add column orden smallint not null default 0 check (orden >= 0),
  add constraint metrica_personalizada_rango_valido
    check (rango_min is null or rango_max is null or rango_max >= rango_min),
  add constraint metrica_personalizada_rango_completo
    check (direccion <> 'RANGO' or (rango_min is not null and rango_max is not null));

-- Una sola métrica principal por hábito.
create unique index metrica_personalizada_una_principal
  on public.metrica_personalizada (habito_id) where principal;

create index metrica_personalizada_habito on public.metrica_personalizada (habito_id, orden);
