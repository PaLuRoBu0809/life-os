// @vitest-environment node
// Spec 011: RLS de suscripcion_push (dos usuarios) y envio_notificacion (solo la escribe la Edge Function).
import { describe, expect, it } from 'vitest';
import { crearUsuariosDePrueba } from '@/test/rls.ts';
import { probarRlsDeTabla } from '@/test/rlsDeTabla.ts';

const suscripcion = () => ({ endpoint: `https://push.ejemplo/${crypto.randomUUID()}`, p256dh: 'p256dh', auth: 'auth' });

probarRlsDeTabla({
  tabla: 'suscripcion_push',
  crearFila: async (usuario) => (await usuario.cliente.from('suscripcion_push').insert(suscripcion()).select('id').single().throwOnError()).data.id,
  insertarConUserId: (usuario, userIdAjeno) => usuario.cliente.from('suscripcion_push').insert({ ...suscripcion(), user_id: userIdAjeno }),
  actualizar: (cliente, id) => cliente.from('suscripcion_push').update({ dispositivo: 'Intruso' }, { count: 'exact' }).eq('id', id),
});

describe('RLS de envio_notificacion', () => {
  it('un usuario no puede escribir envíos, ni siquiera los suyos', async () => {
    const { a } = await crearUsuariosDePrueba();
    const { error } = await a.cliente
      .from('envio_notificacion')
      .insert({ user_id: a.userId, fecha_local: '2026-12-16', programado_para: '2026-12-16T19:15:00Z', resultado: 'ENVIADO' });
    expect(error?.code).toBe('42501');
  });

  it('un usuario sin envíos no lee los de nadie', async () => {
    const { a } = await crearUsuariosDePrueba();
    const { data } = await a.cliente.from('envio_notificacion').select('id');
    expect(data).toEqual([]);
  });
});
