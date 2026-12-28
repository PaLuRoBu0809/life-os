import { crearClienteDePrueba } from '@/shared/pruebas/usuarios';

import { crearServicioSupabase } from './servicio-supabase';

const CODIGO = /\b\d{6}\b/;

type Buzon = { readonly messages: readonly { readonly ID: string }[] };

/** Lee en el buzón local el último correo enviado a esa dirección. */
async function leerCodigo(correo: string): Promise<string> {
  const buzon = process.env.SUPABASE_BUZON;
  for (let intento = 0; intento < 20; intento++) {
    const busqueda = await fetch(`${buzon}/api/v1/search?query=to:${correo}`);
    const id = ((await busqueda.json()) as Buzon).messages[0]?.ID;
    if (id) {
      const mensaje = await fetch(`${buzon}/api/v1/message/${id}`);
      const codigo = CODIGO.exec(((await mensaje.json()) as { Text: string }).Text)?.[0];
      if (!codigo) throw new Error('El correo no trae el código de 6 dígitos.');
      return codigo;
    }
    await new Promise((seguir) => setTimeout(seguir, 250));
  }
  throw new Error('No llegó el correo.');
}

const crearServicio = () =>
  crearServicioSupabase({
    cliente: crearClienteDePrueba(),
    abrirNavegador: async () => null,
    regreso: 'lifeos://',
    zonaHoraria: () => 'America/Bogota',
  });

describe('entrar con correo contra Supabase', () => {
  it('crea la cuenta y su perfil con el código que llega', async () => {
    const correo = `prueba-${crypto.randomUUID()}@lifeos.prueba`;
    const servicio = crearServicio();

    expect(await servicio.enviarCodigo(correo)).toEqual({ ok: true, valor: null });
    const entrada = await servicio.confirmarCodigo(correo, await leerCodigo(correo));

    expect(entrada).toMatchObject({ ok: true, valor: { correo, nombre: correo.split('@')[0] } });
    await servicio.cerrarSesion();
  });

  it('un código equivocado se explica', async () => {
    const correo = `prueba-${crypto.randomUUID()}@lifeos.prueba`;
    const servicio = crearServicio();
    await servicio.enviarCodigo(correo);
    const bueno = await leerCodigo(correo);
    const malo = bueno === '000000' ? '111111' : '000000';

    expect(await servicio.confirmarCodigo(correo, malo)).toEqual({
      ok: false,
      falla: 'codigo_invalido',
    });
  });
});
