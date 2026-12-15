// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { crearUsuarioDePrueba, iniciarSesionEnOtroDispositivo } from '@/test/rls.ts';

const LIMITE_REALTIME_MS = 5_000; // HU-03

describe('perfil (spec 001)', () => {
  it('crea el perfil al registrarse con la zona y el nombre de los metadatos (criterio 2)', async () => {
    const { cliente, userId } = await crearUsuarioDePrueba({ zona_horaria: 'America/Bogota', full_name: 'Isaac Cano' });
    const { data } = await cliente.from('perfil').select().eq('user_id', userId).single().throwOnError();
    expect(data).toMatchObject({
      user_id: userId,
      nombre_visible: 'Isaac Cano',
      zona_horaria: 'America/Bogota',
      limite_notificaciones: 4,
      kpis_elegidos: [],
    });
  });

  it('sin metadatos usa la parte local del correo y deja la zona vacía (Google la completa al abrir)', async () => {
    const { cliente, userId, correo } = await crearUsuarioDePrueba();
    const { data } = await cliente.from('perfil').select().eq('user_id', userId).single().throwOnError();
    expect(data.nombre_visible).toBe(correo.split('@')[0]);
    expect(data.zona_horaria).toBeNull();
  });

  it('rechaza un nombre vacío', async () => {
    const { cliente, userId } = await crearUsuarioDePrueba();
    const { error } = await cliente.from('perfil').update({ nombre_visible: '   ' }).eq('user_id', userId);
    expect(error?.code).toBe('23514'); // check_violation
  });

  it('un cambio de nombre llega al otro dispositivo en menos de 5 s (criterio 7)', async () => {
    const usuario = await crearUsuarioDePrueba();
    const otroDispositivo = await iniciarSesionEnOtroDispositivo(usuario);
    await otroDispositivo.realtime.setAuth();

    let alRecibir: (nombre: string) => void = () => undefined;
    const recibido = new Promise<string>((resolver) => {
      alRecibir = resolver;
    });
    // La suscripción inicial no cuenta en el criterio: se mide desde el cambio hasta que llega.
    // `SUBSCRIBED` solo confirma el canal; la escucha de postgres_changes está lista cuando
    // Realtime manda el evento `system` con status `ok` (en un servidor recién iniciado, como la CI, tarda más).
    await new Promise<void>((listo, fallo) => {
      otroDispositivo
        .channel(`perfil:${usuario.userId}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'perfil', filter: `user_id=eq.${usuario.userId}` },
          (cambio) => alRecibir(String((cambio.new as { nombre_visible: string }).nombre_visible)),
        )
        .on('system', {}, (mensaje: { extension?: string; status?: string; message?: string }) => {
          if (mensaje.extension !== 'postgres_changes') return;
          if (mensaje.status === 'ok') listo();
          else fallo(new Error(mensaje.message ?? 'Realtime no pudo escuchar los cambios'));
        })
        .subscribe((_estado, error) => {
          if (error) fallo(error);
        });
    });

    const inicio = performance.now();
    await usuario.cliente.from('perfil').update({ nombre_visible: 'Nombre nuevo' }).eq('user_id', usuario.userId).throwOnError();
    const limite = new Promise<never>((_, rechazar) =>
      setTimeout(() => rechazar(new Error('No llegó el cambio en 5 s')), LIMITE_REALTIME_MS),
    );

    await expect(Promise.race([recibido, limite])).resolves.toBe('Nombre nuevo');
    expect(performance.now() - inicio).toBeLessThan(LIMITE_REALTIME_MS);
    await otroDispositivo.removeAllChannels();
  });
});
