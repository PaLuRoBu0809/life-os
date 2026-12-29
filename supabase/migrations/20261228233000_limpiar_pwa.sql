-- E5 · ADR 0026: borra el modelo de la PWA (10 migraciones del 9 al 16 de diciembre) para empezar el de docs/datos.md.
-- Las cuentas de auth.users se conservan: la migración siguiente les crea su perfil nuevo.
-- Las extensiones (unaccent, pg_cron, pg_net) se quedan: no guardan datos de la PWA.

do $$
begin
  if exists (select 1 from cron.job where jobname = 'recordatorios') then
    perform cron.unschedule('recordatorios');
  end if;
end;
$$;

drop trigger if exists al_registrarse_crear_perfil on auth.users;

-- `cascade` quita también sus políticas, triggers, llaves foráneas y su lugar en supabase_realtime.
drop table if exists
  public.registro_repaso, public.repaso, public.pregunta,
  public.revision_semanal,
  public.sesion_habilidad, public.habilidad_relacion, public.habilidad,
  public.problema, public.indicador_semana, public.indicador_avance, public.check_in_proyecto, public.proyecto,
  public.envio_notificacion, public.suscripcion_push,
  public.sesion_lectura, public.libro,
  public.plan_ejercicio, public.serie, public.ejercicio_rutina, public.rutina, public.ejercicio,
  public.nota, public.metrica_personalizada, public.check_in, public.habito, public.objetivo, public.area,
  public.perfil
  cascade;

drop function if exists
  public.responder_repaso(uuid, smallint, jsonb, timestamptz, date),
  public.crear_repaso_de_pregunta(),
  public.desenlazar_hijas_de_objetivo(),
  public.sincronizar_sesion_habilidad(),
  public.validar_relacion_sin_ciclo(),
  public.sincronizar_check_in_proyecto(),
  public.invocar_recordatorios(),
  public.sincronizar_sesion_lectura(),
  public.validar_pagina_de_lectura(),
  public.guardar_sesion_fuerza(jsonb),
  public.buscar_notas(text),
  public.limpiar_enlaces_de_nota(),
  public.validar_objetivo_padre(),
  public.texto_busqueda(text),
  public.orden_horizonte(text),
  public.crear_perfil_al_registrarse(),
  public.marcar_actualizado_en()
  cascade;
