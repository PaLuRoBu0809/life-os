/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import { abrirDePrueba } from '../pruebas/sqlite';
import { usarBase, useBaseAbierta, type Base } from './base';
import { convertirParaSubir } from './convertir';
import { guardarFila, marcarHora } from './guardar';
import { idDeArea, idDeDia, nuevoId, SIN_CUENTA } from './ids';
import { crearSesionDeDatos } from './sesion-de-datos';

const ANA = '11111111-1111-4111-8111-111111111111';
const LUIS = '22222222-2222-4222-8222-222222222222';

const conectar = jest.fn();
const datos = crearSesionDeDatos({ abrir: abrirDePrueba, conectar });
const leer = <F>(sql: string) => usarBase().base.getAll<F>(sql);
const cola = async (base: Base = usarBase().base) =>
  (await base.getAll<{ data: string }>('select data from ps_crud')).map(({ data }) =>
    JSON.parse(data),
  );

afterEach(async () => {
  const { abierta } = useBaseAbierta.getState();
  if (abierta) await abierta.base.disconnectAndClear();
  await datos.cerrar();
  jest.clearAllMocks();
});

describe('guardarFila', () => {
  it('crea la fila con dueño y fechas, y solo sube lo que se escribió', async () => {
    await datos.usar(ANA);
    await guardarFila('perfil', ANA, { nombre: 'Ana' });
    const [fila] = await leer<Record<string, unknown>>('select * from perfil');
    expect(fila).toMatchObject({ id: ANA, user_id: ANA, nombre: 'Ana', hora_cierre: null });
    expect(fila?.creado_en).toBe(fila?.actualizado_en);
    expect(Object.keys((await cola())[0].data).sort()).toEqual(
      ['actualizado_en', 'creado_en', 'nombre', 'user_id'].sort(),
    );
  });

  it('al cambiarla recuerda la versión que la persona tenía delante', async () => {
    await datos.usar(ANA);
    await guardarFila('perfil', ANA, { nombre: 'Ana' });
    const [antes] = await leer<{ actualizado_en: string }>('select actualizado_en from perfil');
    await guardarFila('perfil', ANA, { nombre: 'Ana María' });
    expect(await leer('select nombre from perfil')).toEqual([{ nombre: 'Ana María' }]);
    expect((await cola())[1]).toMatchObject({
      op: 'PATCH',
      old: { actualizado_en: antes?.actualizado_en },
    });
  });

  it('no acepta columnas que no existen', async () => {
    await datos.usar(ANA);
    await expect(guardarFila('perfil', ANA, { nombres: 'Ana' } as never)).rejects.toThrow(
      'nombres',
    );
  });

  it('un reloj atrasado no hace perder el cambio nuevo', () => {
    expect(marcarHora('2026-12-28T10:00:00.000Z', Date.parse('2026-12-28T09:00:00Z'))).toBe(
      '2026-12-28T10:00:00.001Z',
    );
    expect(marcarHora(null, 0)).toBe('1970-01-01T00:00:00.000Z');
  });
});

describe('dueño de los datos', () => {
  it('lo registrado sin cuenta pasa a la cuenta sin perder ni repetir (HU-AJU-18)', async () => {
    await datos.usar(null);
    const dia = idDeDia(SIN_CUENTA, '2026-12-28');
    const bloque = nuevoId();
    await guardarFila('perfil', SIN_CUENTA, { nombre: 'Ana' });
    await guardarFila('area_config', idDeArea(SIN_CUENTA, 'lectura'), { area: 'lectura' });
    await guardarFila('dia', dia, { fecha: '2026-12-28', estado: 'en_curso' });
    await guardarFila('bloque', bloque, { dia_id: dia, area: 'lectura', estado: 'planeado' });

    await datos.usar(ANA);
    expect(conectar).toHaveBeenCalledTimes(1);
    expect(await leer('select id, user_id, nombre from perfil')).toEqual([
      { id: ANA, user_id: ANA, nombre: 'Ana' },
    ]);
    expect(await leer('select id from area_config')).toEqual([{ id: idDeArea(ANA, 'lectura') }]);
    expect(await leer('select id, dia_id, user_id from bloque')).toEqual([
      { id: bloque, dia_id: idDeDia(ANA, '2026-12-28'), user_id: ANA },
    ]);
    // El día sube antes que su bloque.
    expect((await cola()).map(({ type }) => type)).toEqual([
      'perfil',
      'area_config',
      'dia',
      'bloque',
    ]);

    await usarBase().base.disconnectAndClear();
    await datos.usar(null);
    expect(await leer('select id from bloque')).toEqual([]);
  });

  it('al pasar, no pisa un cambio más nuevo de la cuenta', async () => {
    await datos.usar(null);
    await guardarFila('perfil', SIN_CUENTA, { nombre: 'Vieja' });
    const sinCuenta = usarBase().base;
    await sinCuenta.execute("update perfil set actualizado_en = '2020-01-01T00:00:00.000Z'");
    await datos.cerrar();

    const cuenta = abrirDePrueba(`lifeos-${ANA}.db`);
    await cuenta.execute(
      "insert into perfil (id, user_id, nombre, actualizado_en) values (?, ?, 'Nueva', '2026-01-01T00:00:00.000Z')",
      [ANA, ANA],
    );
    await cuenta.close();

    await datos.usar(ANA);
    expect(await leer('select nombre from perfil')).toEqual([{ nombre: 'Nueva' }]);
  });

  it('dos cuentas en el mismo teléfono no se mezclan, y salir no pierde lo que falta por subir', async () => {
    await datos.usar(ANA);
    await guardarFila('perfil', ANA, { nombre: 'Ana' });
    await datos.usar(LUIS);
    expect(await leer('select nombre from perfil')).toEqual([]);

    await datos.usar(ANA);
    expect(await leer('select nombre from perfil')).toEqual([{ nombre: 'Ana' }]);
  });

  it('al salir con todo respaldado no quedan datos en el teléfono', async () => {
    await datos.usar(ANA);
    await guardarFila('perfil', ANA, { nombre: 'Ana' });
    await usarBase().base.execute('delete from ps_crud');
    await datos.cerrar();
    await datos.usar(ANA);
    expect(await leer('select nombre from perfil')).toEqual([]);
  });

  it('entrar y salir a la vez deja una sola base abierta', async () => {
    await Promise.all([datos.usar(ANA), datos.cerrar(), datos.usar(LUIS)]);
    expect(usarBase().dueno).toBe(LUIS);
  });
});

it('dos teléfonos sin internet crean el mismo día', () => {
  expect(idDeDia(ANA, '2026-12-28')).toBe(idDeDia(ANA, '2026-12-28'));
  expect(idDeDia(ANA, '2026-12-28')).not.toBe(idDeDia(LUIS, '2026-12-28'));
  expect(idDeDia(ANA, '2026-12-28')).not.toBe(idDeDia(ANA, '2026-12-29'));
});

it('convierte lo que SQLite no sabe guardar', () => {
  expect(convertirParaSubir('bloque', { resultado: '{"series":6}', area: 'gimnasio' })).toEqual({
    resultado: { series: 6 },
    area: 'gimnasio',
  });
  expect(convertirParaSubir('dia', { idea_aplicada: 0 })).toEqual({ idea_aplicada: false });
  expect(convertirParaSubir('dia', { idea_aplicada: null })).toEqual({ idea_aplicada: null });
});
