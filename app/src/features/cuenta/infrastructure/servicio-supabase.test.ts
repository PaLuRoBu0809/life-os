import type { ClienteSupabase } from '@/shared/supabase/cliente';

import { crearServicioSupabase } from './servicio-supabase';

const REGRESO = 'lifeos:///';
const USUARIO = { id: 'a1', email: 'ana@lifeos.prueba' };

function crearCliente(auth: object): ClienteSupabase {
  const consulta = { select: () => ({ maybeSingle: async () => ({ data: { nombre: 'Ana' } }) }) };
  return { auth, from: () => consulta } as unknown as ClienteSupabase;
}

const crear = (cliente: ClienteSupabase | null, vuelta: string | null = null) =>
  crearServicioSupabase({
    cliente,
    regreso: REGRESO,
    abrirNavegador: async () => vuelta,
    zonaHoraria: () => undefined,
  });

const googleListo = {
  signInWithOAuth: async () => ({ data: { url: 'https://google.prueba' }, error: null }),
  exchangeCodeForSession: jest.fn(async () => ({ data: { user: USUARIO }, error: null })),
};

describe('Google', () => {
  it('cambia el código de vuelta por la sesión', async () => {
    const servicio = crear(crearCliente(googleListo), `${REGRESO}?code=abc`);
    expect(await servicio.entrarConGoogle()).toEqual({
      ok: true,
      valor: { id: 'a1', nombre: 'Ana', correo: USUARIO.email },
    });
    expect(googleListo.exchangeCodeForSession).toHaveBeenCalledWith('abc');
  });

  it('cerrar la ventana no es un error', async () => {
    expect(await crear(crearCliente(googleListo)).entrarConGoogle()).toEqual({
      ok: true,
      valor: null,
    });
  });

  it('si vuelve sin código, falla', async () => {
    const servicio = crear(crearCliente(googleListo), `${REGRESO}?error=access_denied`);
    expect(await servicio.entrarConGoogle()).toEqual({ ok: false, falla: 'desconocida' });
  });
});

describe('fallas', () => {
  it.each([
    [{ name: 'AuthRetryableFetchError' }, 'sin_internet'],
    [{ name: 'AuthApiError', code: 'over_email_send_rate_limit' }, 'demasiados_intentos'],
    [{ name: 'AuthApiError', code: 'algo_nuevo' }, 'desconocida'],
  ])('%j se explica como %s', async (error, falla) => {
    const servicio = crear(crearCliente({ signInWithOtp: async () => ({ error }) }));
    expect(await servicio.enviarCodigo('ana@lifeos.prueba')).toEqual({ ok: false, falla });
  });

  it('sin datos de la nube lo dice, y no se rompe', async () => {
    const servicio = crear(null);
    expect(await servicio.entrarConGoogle()).toEqual({ ok: false, falla: 'sin_nube' });
    expect(await servicio.enviarCodigo('a@b.co')).toEqual({ ok: false, falla: 'sin_nube' });
  });
});
