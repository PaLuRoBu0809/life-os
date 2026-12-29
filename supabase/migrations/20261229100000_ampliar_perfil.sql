-- E11 · Primer uso (HU-AJU-01, 06) y hora límite de Organiza tu día (HU-HOY-01)

alter table public.perfil
  add column primer_uso jsonb check (jsonb_typeof(primer_uso) = 'object'),
  add column hora_limite_organiza time not null default '12:00';

comment on column public.perfil.primer_uso is
  'Avance del primer uso: {"hechos":["areas"],"saltados":["horario"],"cerrado":true,"tarjeta_cerrada":false}. Null: no lo ha empezado.';
comment on column public.perfil.hora_limite_organiza is
  'Hasta esta hora, Organiza tu día sale completo; después, en versión corta. 12:00 es una sugerencia editable.';
