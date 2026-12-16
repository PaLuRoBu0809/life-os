import { supabase } from '@/shared/supabase/cliente.ts';
import { horaCorta, type Preferencias } from '../domain/preferencias.ts';

export async function leerPreferencias(userId: string): Promise<Preferencias> {
  const { data, error } = await supabase.from('perfil').select('limite_notificaciones, silencio_desde, silencio_hasta').eq('user_id', userId).single();
  if (error) throw error;
  return { limiteDiario: data.limite_notificaciones, silencioDesde: horaCorta(data.silencio_desde), silencioHasta: horaCorta(data.silencio_hasta) };
}

export async function guardarPreferencias(userId: string, preferencias: Preferencias): Promise<Preferencias> {
  const { error } = await supabase
    .from('perfil')
    .update({ limite_notificaciones: preferencias.limiteDiario, silencio_desde: preferencias.silencioDesde, silencio_hasta: preferencias.silencioHasta })
    .eq('user_id', userId);
  if (error) throw error;
  return preferencias;
}

/** Guarda (o renueva) la suscripción de este dispositivo. El endpoint es único. */
export async function guardarSuscripcion(suscripcion: PushSubscriptionJSON, dispositivo: string): Promise<void> {
  const { endpoint, keys } = suscripcion;
  if (!endpoint || !keys?.p256dh || !keys.auth) throw new Error('La suscripción del navegador vino incompleta');
  const { error } = await supabase
    .from('suscripcion_push')
    .upsert({ endpoint, p256dh: keys.p256dh, auth: keys.auth, dispositivo: dispositivo.slice(0, 120) }, { onConflict: 'endpoint' });
  if (error) throw error;
}

export async function borrarSuscripcion(endpoint: string): Promise<void> {
  const { error } = await supabase.from('suscripcion_push').delete().eq('endpoint', endpoint);
  if (error) throw error;
}
