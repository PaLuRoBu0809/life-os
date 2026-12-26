// Edge Function `recordatorios` (ADR 0005, spec 011, docs/funciones.md). La llama pg_cron cada minuto.
// Lee con service_role, decide con `decidirRecordatorios` (puro, con vectores) y envía Web Push con VAPID.
import { createClient } from '@supabase/supabase-js';
import webpush from 'web-push';
import { decidirRecordatorios, momentoLocal, RESULTADOS, type HabitoParaRecordar, type UsuarioParaRecordar } from '../_shared/recordatorios/decidir.ts';

const NOMBRE_DE_TIPO: Readonly<Record<string, string>> = {
  FUERZA: 'Gimnasio',
  LECTURA: 'Lectura',
  BIENESTAR: 'Mindset',
  PERSONALIZADO: 'Hábito',
  PROYECTO: 'Proyecto',
  HABILIDAD: 'Habilidad',
};

const problema = (status: number, title: string, detail: string): Response =>
  new Response(JSON.stringify({ type: 'about:blank', title, status, detail }), { status, headers: { 'Content-Type': 'application/problem+json' } });

const sinPunto = (texto: string): string => texto.trim().replace(/\.$/, '');
const minuscula = (texto: string): string => texto.charAt(0).toLowerCase() + texto.slice(1);

/** Misma frase que `fraseDelPlan` de la PWA: "Si [disparador], entonces [acción]". */
function frase(disparador: string, accion: string): string {
  const laAccion = minuscula(sinPunto(accion).replace(/^entonces\s+/i, ''));
  const elDisparador = minuscula(sinPunto(disparador).replace(/^si\s+/i, '').replace(/,$/, ''));
  if (!elDisparador) return laAccion.charAt(0).toUpperCase() + laAccion.slice(1);
  return `Si ${elDisparador}, entonces ${laAccion}`;
}

Deno.serve(async (peticion) => {
  if (peticion.method !== 'POST') return problema(405, 'Método no permitido', 'Usa POST.');

  const url = Deno.env.get('SUPABASE_URL');
  const llave = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const vapidPublica = Deno.env.get('VAPID_PUBLIC_KEY');
  const vapidPrivada = Deno.env.get('VAPID_PRIVATE_KEY');
  const vapidContacto = Deno.env.get('VAPID_SUBJECT');
  if (!url || !llave || !vapidPublica || !vapidPrivada || !vapidContacto) {
    return problema(503, 'Recordatorios sin configurar', 'Faltan los secretos de Supabase o las llaves VAPID.');
  }
  // Solo el cron (que manda la llave service_role) puede disparar envíos.
  if (peticion.headers.get('Authorization') !== `Bearer ${llave}`) return problema(401, 'No autorizado', 'Esta función solo la llama el cron.');
  webpush.setVapidDetails(vapidContacto, vapidPublica, vapidPrivada);

  const supabase = createClient(url, llave, { auth: { persistSession: false } });
  const ahora = new Date();

  const { data: perfiles, error: errorPerfiles } = await supabase
    .from('perfil')
    .select('user_id, zona_horaria, limite_notificaciones, silencio_desde, silencio_hasta')
    .not('zona_horaria', 'is', null);
  if (errorPerfiles) return problema(500, 'No pudimos leer los perfiles', errorPerfiles.message);

  const usuarios: UsuarioParaRecordar[] = perfiles.map((perfil) => ({
    userId: perfil.user_id,
    zonaHoraria: perfil.zona_horaria,
    limiteDiario: perfil.limite_notificaciones,
    silencioDesde: perfil.silencio_desde,
    silencioHasta: perfil.silencio_hasta,
  }));
  if (usuarios.length === 0) return Response.json({ decididos: 0 });

  const { data: filasHabito, error: errorHabitos } = await supabase
    .from('habito')
    .select('id, user_id, tipo, disparador, accion, hora, dias')
    .eq('activo', true)
    .not('hora', 'is', null);
  if (errorHabitos) return problema(500, 'No pudimos leer los hábitos', errorHabitos.message);

  const habitos: HabitoParaRecordar[] = filasHabito.map((fila) => ({
    id: fila.id,
    userId: fila.user_id,
    hora: fila.hora,
    dias: fila.dias,
    titulo: NOMBRE_DE_TIPO[fila.tipo] ?? 'Life OS',
    cuerpo: frase(fila.disparador ?? '', fila.accion),
  }));

  // Fechas locales posibles de hoy (las zonas pueden estar en días distintos).
  const fechas = [...new Set(usuarios.flatMap((usuario) => (usuario.zonaHoraria ? [momentoLocal(ahora, usuario.zonaHoraria).fecha] : [])))];
  const idsDeHabito = habitos.map((habito) => habito.id);

  const [checkIns, envios] = await Promise.all([
    supabase.from('check_in').select('habito_id, fecha').in('fecha', fechas).in('habito_id', idsDeHabito),
    supabase.from('envio_notificacion').select('user_id, habito_id, fecha_local, resultado').in('fecha_local', fechas),
  ]);
  if (checkIns.error) return problema(500, 'No pudimos leer los check-ins', checkIns.error.message);
  if (envios.error) return problema(500, 'No pudimos leer los envíos', envios.error.message);

  const enviadosHoy = new Map<string, number>();
  for (const envio of envios.data) {
    if (envio.resultado !== 'ENVIADO') continue;
    const clave = `${envio.user_id}|${envio.fecha_local}`;
    enviadosHoy.set(clave, (enviadosHoy.get(clave) ?? 0) + 1);
  }

  const decisiones = decidirRecordatorios({
    ahora: ahora.toISOString(),
    usuarios,
    habitos,
    checkIns: new Set(checkIns.data.map((fila) => `${fila.habito_id}|${fila.fecha}`)),
    yaDecididos: new Set(envios.data.map((fila) => `${fila.habito_id}|${fila.fecha_local}`)),
    enviadosHoy,
  });

  for (const decision of decisiones) {
    // Reclama la fila primero: si otra ejecución ya la tomó, el índice único lo impide y no se duplica el push.
    const { data: reclamada, error: errorReclamo } = await supabase
      .from('envio_notificacion')
      .insert({
        user_id: decision.userId,
        habito_id: decision.habitoId,
        fecha_local: decision.fechaLocal,
        programado_para: decision.programadoPara,
        resultado: decision.resultado === RESULTADOS.ENVIAR ? 'FALLO' : decision.resultado,
      })
      .select('id')
      .maybeSingle();
    if (errorReclamo || !reclamada || decision.resultado !== RESULTADOS.ENVIAR) continue;

    const { data: suscripciones } = await supabase.from('suscripcion_push').select('id, endpoint, p256dh, auth').eq('user_id', decision.userId);
    if (!suscripciones || suscripciones.length === 0) {
      await supabase.from('envio_notificacion').update({ resultado: 'SIN_SUSCRIPCION' }).eq('id', reclamada.id);
      continue;
    }

    let algunoLlego = false;
    for (const suscripcion of suscripciones) {
      try {
        await webpush.sendNotification({ endpoint: suscripcion.endpoint, keys: { p256dh: suscripcion.p256dh, auth: suscripcion.auth } }, JSON.stringify(decision.carga), { TTL: 600 });
        algunoLlego = true;
      } catch (error) {
        const estado = (error as { statusCode?: number }).statusCode;
        // 404/410: la suscripción ya no existe (ADR 0005).
        if (estado === 404 || estado === 410) await supabase.from('suscripcion_push').delete().eq('id', suscripcion.id);
      }
    }
    await supabase
      .from('envio_notificacion')
      .update(algunoLlego ? { resultado: 'ENVIADO', enviado_en: new Date().toISOString() } : { resultado: 'FALLO' })
      .eq('id', reclamada.id);
  }

  return Response.json({ decididos: decisiones.length });
});
