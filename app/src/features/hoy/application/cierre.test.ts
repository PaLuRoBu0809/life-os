/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import { nuevoId, usarBase } from '@/shared/datos';
import { useBaseAbierta } from '@/shared/datos/base';
import { abrirDePrueba } from '@/shared/pruebas/sqlite';

import { cerrarBloque, crearBloque, leerBloque, moverBloque, quitarBloque } from './acciones';
import { cerrarDiasPasados, guardarResumenes } from './cierre';

const LUNES = '2026-12-28';
let mockAhora = new Date(2026, 11, 28, 18);
jest.mock('@/shared/fechas/usar-ahora', () => ({ ahoraMismo: () => mockAhora }));

const crear = (
  inicio: number,
  area: 'proyectos' | 'lectura' = 'proyectos',
  origen?: 'registro_rapido',
) => crearBloque({ fecha: LUNES, tramo: { inicio, fin: inicio + 60 }, area, origen });
const leer = <F>(sql: string) => usarBase().base.getAll<F>(sql);
const estadoDelDia = async () =>
  (await leer<{ estado: string | null }>('select estado from dia'))[0]?.estado ?? null;
const horaDe = async (tabla: string) =>
  Date.parse(
    (await leer<{ actualizado_en: string }>(`select actualizado_en from ${tabla}`))[0]
      ?.actualizado_en ?? '',
  );

beforeEach(() => {
  mockAhora = new Date(2026, 11, 28, 18);
  const dueno = nuevoId();
  useBaseAbierta.setState({ abierta: { base: abrirDePrueba(`${dueno}.db`), dueno } });
});

describe('el último bloque cierra el día (HU-HOY-13)', () => {
  it('solo cuando no queda ninguno abierto, y planear otro lo reabre', async () => {
    const [uno, dos] = [await crear(600), await crear(700)];
    await cerrarBloque(uno, 'hecho');
    expect(await estadoDelDia()).toBeNull();
    await cerrarBloque(dos, 'no_hecho');
    expect(await estadoDelDia()).toBe('cerrado');
    await crear(1140);
    expect(await estadoDelDia()).toBe('en_curso');
  });

  it('ni lo registrado aparte ni quitar un bloque cierran el día', async () => {
    await cerrarBloque(await crear(600, 'lectura', 'registro_rapido'), 'hecho');
    await quitarBloque(await crear(700));
    expect(await estadoDelDia()).toBeNull();
  });

  it('corregir un bloque de otro día no cierra el de hoy', async () => {
    const id = await crear(600);
    mockAhora = new Date(2026, 11, 29, 9);
    await cerrarBloque(id, 'hecho');
    expect(await estadoDelDia()).toBeNull();
  });
});

describe('pasada la medianoche (HU-HOY-15)', () => {
  it('lo abierto queda sin cerrar y el día cerrado; hoy no se toca', async () => {
    const id = await crear(600);
    await cerrarDiasPasados(new Date(2026, 11, 28, 23, 59));
    expect((await leerBloque(id))?.estado).toBe('planeado');
    await cerrarDiasPasados(new Date(2026, 11, 29, 0, 0));
    expect(await leerBloque(id)).toMatchObject({ estado: 'sin_cerrar', noHecho: false });
    expect(await estadoDelDia()).toBe('cerrado');
  });

  it('uno que cruza la medianoche sigue hasta su hora de terminar', async () => {
    const id = await crear(23 * 60 + 30);
    await cerrarDiasPasados(new Date(2026, 11, 29, 0, 10));
    expect((await leerBloque(id))?.estado).toBe('planeado');
    expect(await estadoDelDia()).toBeNull();
    await cerrarDiasPasados(new Date(2026, 11, 29, 0, 30));
    expect((await leerBloque(id))?.estado).toBe('sin_cerrar');
    expect(await estadoDelDia()).toBe('cerrado');
  });

  it('no le gana a lo que se haya hecho en otro teléfono', async () => {
    await crear(600);
    const antes = await horaDe('bloque');
    await cerrarDiasPasados(new Date(2026, 11, 30));
    expect((await horaDe('bloque')) - antes).toBe(1);
  });
});

describe('resumen_dia (ADR 0020)', () => {
  const resumenes = () =>
    leer<Record<string, unknown>>(
      'select fecha, planeados, hechos, parciales, cumplimiento, minutos, areas from resumen_dia',
    );

  it('nace con el primer bloque cerrado y sigue lo que se corrige después', async () => {
    const [uno, dos] = [await crear(600), await crear(700, 'lectura')];
    await guardarResumenes(LUNES);
    expect(await resumenes()).toEqual([]);

    await cerrarBloque(uno, 'hecho', { resumen: '1 tarea', minutos: 45 });
    await guardarResumenes(LUNES);
    expect(await resumenes()).toMatchObject([
      { fecha: LUNES, planeados: 2, hechos: 1, cumplimiento: 50, minutos: 45 },
    ]);

    // Al día siguiente todavía se corrige.
    await cerrarBloque(dos, 'parcial');
    await guardarResumenes('2026-12-29');
    expect(await resumenes()).toMatchObject([{ parciales: 1, cumplimiento: 75, minutos: 105 }]);
  });

  it('lleva la hora de su bloque más reciente y no se reescribe si nada cambió', async () => {
    await cerrarBloque(await crear(600), 'hecho');
    await guardarResumenes(LUNES);
    const hora = await horaDe('resumen_dia');
    expect(hora).toBe(await horaDe('bloque'));

    // Así lo devuelve Postgres: otro orden y otros espacios.
    await usarBase().base.execute('update resumen_dia set areas = ?', [
      '{"proyectos": {"hechos": 1, "minutos": 60, "parciales": 0, "planeados": 1, "resultado": "Proyectos · Hecho"}}',
    ]);
    await guardarResumenes(LUNES);
    expect(await horaDe('resumen_dia')).toBe(hora);
  });

  it('un cambio que no altera los números no lo toca', async () => {
    const id = await crear(600);
    await cerrarBloque(id, 'hecho');
    await guardarResumenes(LUNES);
    const hora = await horaDe('resumen_dia');
    await moverBloque(id, { inicio: 700, fin: 760 });
    await guardarResumenes(LUNES);
    expect(await horaDe('resumen_dia')).toBe(hora);
  });
});
