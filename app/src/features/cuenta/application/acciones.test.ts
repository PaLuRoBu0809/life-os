import {
  cerrarSesion,
  confirmarCodigo,
  entrarConGoogle,
  iniciarCuenta,
  pedirCodigo,
  usarSinCuenta,
} from './acciones';
import { useEstadoDeCuenta } from './estado';
import type { AlmacenDeCuenta, Recuerdo, ServicioDeCuenta } from './puertos';

const CUENTA = { id: 'a1', nombre: 'Ana', correo: 'ana@lifeos.prueba' };

function preparar(guardado: Recuerdo | null = null, cambios: Partial<ServicioDeCuenta> = {}) {
  let recuerdo = guardado;
  let terminar = () => undefined as void;
  const almacen: AlmacenDeCuenta = {
    leer: async () => recuerdo,
    guardar: async (nuevo) => void (recuerdo = nuevo),
    borrar: async () => void (recuerdo = null),
  };
  const servicio: ServicioDeCuenta = {
    entrarConGoogle: async () => ({ ok: true, valor: CUENTA }),
    enviarCodigo: jest.fn(async () => ({ ok: true, valor: null }) as const),
    confirmarCodigo: jest.fn(async () => ({ ok: true, valor: CUENTA }) as const),
    cerrarSesion: async () => undefined,
    alTerminarSesion: (avisar) => void (terminar = avisar),
    ...cambios,
  };
  const datos = { usar: jest.fn(async () => undefined), cerrar: jest.fn(async () => undefined) };
  return { almacen, servicio, datos, leer: () => recuerdo, terminar: () => terminar() };
}

const estado = () => useEstadoDeCuenta.getState();

describe('al abrir', () => {
  it('la primera vez pregunta', async () => {
    await iniciarCuenta(preparar());
    expect(estado()).toEqual({ tipo: 'sin_decidir' });
  });

  it('recuerda la cuenta sin esperar a la red', async () => {
    const puertos = preparar({ tipo: 'con_cuenta', cuenta: CUENTA });
    await iniciarCuenta(puertos);
    expect(estado()).toEqual({ tipo: 'con_cuenta', cuenta: CUENTA });
    expect(puertos.datos.usar).toHaveBeenCalledWith(CUENTA.id);
  });

  it('si no puede leer lo guardado, vuelve a preguntar', async () => {
    const { almacen, servicio, datos } = preparar();
    const leer = () => Promise.reject(new Error('dañado'));
    await iniciarCuenta({ servicio, datos, almacen: { ...almacen, leer } });
    expect(estado()).toEqual({ tipo: 'sin_decidir' });
  });
});

describe('entrar', () => {
  it('con Google guarda la cuenta', async () => {
    const puertos = preparar();
    await iniciarCuenta(puertos);
    await entrarConGoogle();
    expect(estado()).toEqual({ tipo: 'con_cuenta', cuenta: CUENTA });
    expect(puertos.leer()).toEqual({ tipo: 'con_cuenta', cuenta: CUENTA });
  });

  it('cerrar la ventana de Google no cambia nada ni es un error', async () => {
    await iniciarCuenta(
      preparar(null, { entrarConGoogle: async () => ({ ok: true, valor: null }) }),
    );
    expect((await entrarConGoogle()).ok).toBe(true);
    expect(estado()).toEqual({ tipo: 'sin_decidir' });
  });

  it('limpia el correo antes de enviar el código', async () => {
    const puertos = preparar();
    await iniciarCuenta(puertos);
    expect(await pedirCodigo('  Ana@LifeOS.prueba ')).toEqual({ ok: true, valor: CUENTA.correo });
    expect(puertos.servicio.enviarCodigo).toHaveBeenCalledWith(CUENTA.correo);
  });

  it('un correo o un código incompletos no llegan al servidor', async () => {
    const puertos = preparar();
    await iniciarCuenta(puertos);
    expect(await pedirCodigo('ana@')).toEqual({ ok: false, falla: 'correo_invalido' });
    expect(await confirmarCodigo(CUENTA.correo, '123')).toEqual({
      ok: false,
      falla: 'codigo_invalido',
    });
    expect(puertos.servicio.enviarCodigo).not.toHaveBeenCalled();
    expect(puertos.servicio.confirmarCodigo).not.toHaveBeenCalled();
  });
});

describe('sin cuenta y salir', () => {
  it('seguir sin cuenta se recuerda', async () => {
    const puertos = preparar();
    await iniciarCuenta(puertos);
    await usarSinCuenta();
    expect(estado()).toEqual({ tipo: 'sin_cuenta' });
    expect(puertos.leer()).toEqual({ tipo: 'sin_cuenta' });
    expect(puertos.datos.usar).toHaveBeenCalledWith(null);
  });

  it('cerrar sesión olvida la cuenta', async () => {
    const puertos = preparar({ tipo: 'con_cuenta', cuenta: CUENTA });
    await iniciarCuenta(puertos);
    await cerrarSesion();
    expect(estado()).toEqual({ tipo: 'sin_decidir' });
    expect(puertos.leer()).toBeNull();
    expect(puertos.datos.cerrar).toHaveBeenCalled();
  });

  it('si el servidor termina la sesión, solo afecta a quien tiene cuenta', async () => {
    const sin = preparar({ tipo: 'sin_cuenta' });
    await iniciarCuenta(sin);
    sin.terminar();
    expect(estado()).toEqual({ tipo: 'sin_cuenta' });

    const con = preparar({ tipo: 'con_cuenta', cuenta: CUENTA });
    await iniciarCuenta(con);
    con.terminar();
    await Promise.resolve();
    expect(estado()).toEqual({ tipo: 'sin_decidir' });
  });
});
