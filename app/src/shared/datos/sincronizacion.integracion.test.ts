/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import { createClient } from '@supabase/supabase-js';

import { abrirDePrueba } from '../pruebas/sqlite';
import { crearDosUsuarios, type UsuarioDePrueba } from '../pruebas/usuarios';
import { cerrarDiasPasados, guardarResumenes } from '@/features/hoy/application/cierre';

import { useBaseAbierta, type Base } from './base';
import { crearConexion } from './conectar';
import { guardarFila } from './guardar';
import { idDeDia, nuevoId, SIN_CUENTA } from './ids';
import { pasarACuenta } from './pasar-a-cuenta';

const FECHA = '2026-12-28';

/** Un teléfono con su propio SQLite y una red que se puede cortar. */
function crearTelefono(usuario: UsuarioDePrueba, token: string) {
  const red = { hay: true, respuestasPerdidas: 0 };
  const cliente = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: { Authorization: `Bearer ${token}` },
      fetch: async (...pedido) => {
        if (!red.hay) throw new TypeError('sin red');
        const respuesta = await fetch(...pedido);
        if (red.respuestasPerdidas > 0) {
          red.respuestasPerdidas -= 1;
          throw new TypeError('se cortó antes de la respuesta');
        }
        return respuesta;
      },
    },
  });
  jest.spyOn(cliente.auth, 'getSession').mockResolvedValue({
    data: { session: { access_token: token, user: { id: usuario.id } } },
    error: null,
  } as never);

  const base = abrirDePrueba(`${nuevoId()}.db`);
  const conectar = crearConexion({ cliente, direccion: process.env.POWERSYNC_URL });
  return {
    base,
    red,
    conectar: () => {
      red.hay = true;
      conectar(base, usuario.id);
    },
    cortar: async () => {
      red.hay = false;
      await base.disconnect();
    },
    /** Las acciones que siguen ocurren en este teléfono. */
    usar: () => useBaseAbierta.setState({ abierta: { base, dueno: usuario.id } }),
    /** Escribe como lo haría una acción en este teléfono. */
    guardar: async (...datos: Parameters<typeof guardarFila>) => {
      useBaseAbierta.setState({ abierta: { base, dueno: usuario.id } });
      await guardarFila(...datos);
    },
  };
}

/** PowerSync espera 5 s antes de cada reintento: tres respuestas perdidas ya son 15 s. */
async function hasta(condicion: () => Promise<boolean>): Promise<void> {
  for (let intento = 0; intento < 400; intento++) {
    if (await condicion()) return;
    await new Promise((seguir) => setTimeout(seguir, 100));
  }
  throw new Error('No se cumplió en 40 s.');
}

const contar = async (base: Base, tabla: string) =>
  (await base.get<{ n: number }>(`select count(*) as n from ${tabla}`)).n;
const subio = (base: Base) => hasta(async () => (await contar(base, 'ps_crud')) === 0);
const nombreEn = async (base: Base) =>
  (await base.getOptional<{ nombre: string }>('select nombre from perfil'))?.nombre;
const avisosEn = (base: Base) =>
  base.getAll<{ tipo: string; texto: string }>('select tipo, texto from aviso');

let a: UsuarioDePrueba;
let b: UsuarioDePrueba;
let tokenA: string;
let tokenB: string;

beforeEach(async () => {
  ({ a, b } = await crearDosUsuarios());
  const leer = async (usuario: UsuarioDePrueba) =>
    (await usuario.cliente.auth.getSession()).data.session!.access_token;
  [tokenA, tokenB] = await Promise.all([leer(a), leer(b)]);
});

const dia = () => idDeDia(a.id, FECHA);
const bloque = (hora: number) => ({
  dia_id: dia(),
  area: 'gimnasio',
  inicio: `${FECHA}T${String(hora).padStart(2, '0')}:00:00.000Z`,
  fin: `${FECHA}T${String(hora).padStart(2, '0')}:45:00.000Z`,
  resultado: JSON.stringify({ series: hora }),
});

it('lo registrado sin red sube completo y sin repetirse, y llega solo a los teléfonos de su dueño', async () => {
  const uno = crearTelefono(a, tokenA);
  await uno.cortar();
  await uno.guardar('dia', dia(), { fecha: FECHA, idea_aplicada: 1 });
  for (let hora = 0; hora < 20; hora++) await uno.guardar('bloque', nuevoId(), bloque(hora));
  expect(await contar(uno.base, 'bloque')).toBe(20);

  uno.red.respuestasPerdidas = 3;
  uno.conectar();
  await subio(uno.base);
  const { data } = await a.cliente.from('bloque').select('resultado');
  expect(data).toHaveLength(20);
  expect(data?.[0]?.resultado).toEqual({ series: expect.any(Number) });
  expect(await avisosEn(uno.base)).toEqual([]);

  const dos = crearTelefono(a, tokenA);
  const ajeno = crearTelefono(b, tokenB);
  dos.conectar();
  ajeno.conectar();
  await hasta(async () => (await contar(dos.base, 'bloque')) === 20);
  await ajeno.base.waitForFirstSync();
  expect(await contar(ajeno.base, 'bloque')).toBe(0);
  expect(await contar(ajeno.base, 'perfil')).toBe(1);
});

it.each(['el más reciente sube primero', 'el más reciente sube de último'])(
  'editar lo mismo en dos teléfonos deja el más reciente y avisa una vez: %s',
  async (orden) => {
    const viejo = crearTelefono(a, tokenA);
    const nuevo = crearTelefono(a, tokenA);
    for (const telefono of [viejo, nuevo]) {
      telefono.conectar();
      await hasta(async () => (await nombreEn(telefono.base)) !== undefined);
      await telefono.cortar();
    }
    await viejo.guardar('perfil', a.id, { nombre: 'Viejo' });
    await new Promise((seguir) => setTimeout(seguir, 20));
    await nuevo.guardar('perfil', a.id, { nombre: 'Nuevo' });

    const turnos = orden === 'el más reciente sube primero' ? [nuevo, viejo] : [viejo, nuevo];
    for (const telefono of turnos) {
      telefono.conectar();
      await subio(telefono.base);
    }

    for (const { base } of [viejo, nuevo]) {
      await hasta(async () => (await nombreEn(base)) === 'Nuevo');
      await hasta(async () => (await contar(base, 'aviso')) === 1);
      expect((await avisosEn(base))[0]).toMatchObject({
        tipo: 'cambio_reemplazado',
        texto: expect.stringMatching(/^Editaste tu perfil en dos teléfonos/),
      });
    }
  },
);

it('editar por turnos en dos teléfonos no avisa nada', async () => {
  const uno = crearTelefono(a, tokenA);
  const dos = crearTelefono(a, tokenA);
  uno.conectar();
  dos.conectar();
  await hasta(async () => (await nombreEn(uno.base)) !== undefined);
  await uno.guardar('perfil', a.id, { nombre: 'Primero' });
  await hasta(async () => (await nombreEn(dos.base)) === 'Primero');
  await dos.guardar('perfil', a.id, { nombre: 'Segundo' });
  await hasta(async () => (await nombreEn(uno.base)) === 'Segundo');
  expect(await avisosEn(uno.base)).toEqual([]);
});

it('la medianoche en un teléfono sin red no pisa lo que se cerró en otro (HU-HOY-15)', async () => {
  const id = nuevoId();
  const uno = crearTelefono(a, tokenA);
  const dos = crearTelefono(a, tokenA);
  await uno.guardar('dia', dia(), { fecha: FECHA });
  await uno.guardar('bloque', id, { ...bloque(9), estado: 'planeado' });
  uno.conectar();
  dos.conectar();
  await hasta(async () => (await contar(dos.base, 'bloque')) === 1);
  await dos.cortar();

  uno.usar();
  await uno.guardar('bloque', id, { estado: 'hecho', resultado: '{"minutos":52}' });
  await guardarResumenes(FECHA);
  await subio(uno.base);

  dos.usar();
  await cerrarDiasPasados(new Date(2026, 11, 29, 0, 5));
  await guardarResumenes('2026-12-29');
  dos.conectar();
  await subio(dos.base);

  for (const { base } of [uno, dos]) {
    await hasta(async () => {
      const fila = await base.get<{ estado: string }>('select estado from bloque');
      const resumen = await base.getOptional<{ hechos: number }>('select hechos from resumen_dia');
      return fila.estado === 'hecho' && resumen?.hechos === 1;
    });
    expect(await avisosEn(base)).toEqual([]);
  }
  const { data } = await a.cliente.from('resumen_dia').select('minutos, areas').single();
  expect(data).toEqual({
    minutos: 52,
    areas: { gimnasio: expect.objectContaining({ hechos: 1, minutos: 52 }) },
  });
});

it('un dato que la nube no acepta se avisa y no traba lo que sigue', async () => {
  const uno = crearTelefono(a, tokenA);
  await uno.guardar('perfil', a.id, { nombre: 'x'.repeat(61) });
  await uno.guardar('dia', dia(), { fecha: FECHA });
  uno.conectar();
  await subio(uno.base);
  expect((await a.cliente.from('dia').select('id')).data).toHaveLength(1);
  expect(await avisosEn(uno.base)).toEqual([expect.objectContaining({ tipo: 'cambio_rechazado' })]);
});

it('lo configurado sin cuenta y sin nombre también sube, con el nombre de la cuenta', async () => {
  const suelta = abrirDePrueba(`${nuevoId()}.db`);
  useBaseAbierta.setState({ abierta: { base: suelta, dueno: SIN_CUENTA } });
  await guardarFila('perfil', SIN_CUENTA, { hora_despertar: '06:30', primer_uso: '{"hechos":[]}' });
  const { data: antes } = await a.cliente.from('perfil').select('nombre').single();

  const uno = crearTelefono(a, tokenA);
  await pasarACuenta(suelta, uno.base, a.id);
  uno.conectar();
  await subio(uno.base);
  const { data } = await a.cliente
    .from('perfil')
    .select('nombre, hora_despertar, primer_uso')
    .single();
  expect(data).toEqual({ ...antes, hora_despertar: '06:30:00', primer_uso: { hechos: [] } });
  expect(await avisosEn(uno.base)).toEqual([]);
});

it('lo registrado sin cuenta le gana al perfil automático y sube a la cuenta (HU-AJU-18)', async () => {
  const suelta = abrirDePrueba(`${nuevoId()}.db`);
  useBaseAbierta.setState({ abierta: { base: suelta, dueno: SIN_CUENTA } });
  await guardarFila('perfil', SIN_CUENTA, { nombre: 'Elegido' });
  await guardarFila('dia', idDeDia(SIN_CUENTA, FECHA), { fecha: FECHA });
  await guardarFila('bloque', nuevoId(), { ...bloque(9), dia_id: idDeDia(SIN_CUENTA, FECHA) });

  const uno = crearTelefono(a, tokenA);
  await pasarACuenta(suelta, uno.base, a.id);
  uno.conectar();
  await subio(uno.base);
  const { data } = await a.cliente.from('perfil').select('nombre, hora_cierre').single();
  expect(data).toEqual({ nombre: 'Elegido', hora_cierre: '21:00:00' });
  expect((await a.cliente.from('bloque').select('dia_id')).data).toEqual([{ dia_id: dia() }]);
  expect(await avisosEn(uno.base)).toEqual([]);
});
