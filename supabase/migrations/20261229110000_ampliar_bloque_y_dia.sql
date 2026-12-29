-- E12 · Nombre de cada bloque (HU-HOY-07) y horas con las que se armó cada día (HU-HOY-01, 13)

alter table public.bloque
  add column titulo text check (length(btrim(titulo)) between 1 and 120),
  drop constraint bloque_objeto_tipo_check,
  add constraint bloque_objeto_tipo_check
    check (objeto_tipo in ('rutina', 'sesion_gym', 'tarea', 'tema', 'libro'));
comment on column public.bloque.titulo is
  'Lo que se lee en la línea de tiempo: rutina, tarea, tema o libro. Se copia al crear el bloque. Null: solo el área.';
comment on column public.bloque.objeto_tipo is
  'Qué se trabaja: rutina (entreno sin empezar), sesion_gym (ya empezado), tarea, tema o libro. Null: solo el área.';
comment on column public.bloque.resultado is
  'Lo que quedó al cerrar. "resumen" es el texto corto que muestra Hoy; lo demás lo define cada sección. "motivo":"no_hecho" si la persona dijo que no lo hizo.';

alter table public.dia
  add column hora_despertar time,
  add column hora_cierre time,
  add column hora_limite_organiza time;
comment on column public.dia.hora_despertar is
  'Horas del perfil copiadas al crear el día: un cambio en Ajustes rige desde el siguiente. Null: sin configurar ese día.';
comment on column public.dia.hora_cierre is 'Hora en que este día pasa al resumen de noche.';
comment on column public.dia.hora_limite_organiza is 'Hasta qué hora Organiza tu día salió completo este día.';
