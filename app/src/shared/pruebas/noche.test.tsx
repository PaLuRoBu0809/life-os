/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import { fireEvent, waitFor } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import { renderRouter, screen } from 'expo-router/testing-library';

import { cerrarBloque, comenzarDia, crearBloque, leerBloquesDelDia } from '@/features/hoy';
import { usarBase } from '@/shared/datos';

const FECHA = '2026-12-28';
const h = (hora: number, minuto = 0) => hora * 60 + minuto;

let mockAhora = new Date(2026, 11, 28, 20, 50);
jest.mock('@/shared/fechas/usar-ahora', () => ({
  useAhora: () => mockAhora,
  ahoraMismo: () => mockAhora,
}));

async function abrirApp() {
  await renderRouter('./app', { initialUrl: '/' });
  jest.useRealTimers();
}
const boton = (name: string | RegExp) => screen.findByRole('button', { name });
const tocar = async (name: string | RegExp) => fireEvent.press(await boton(name));
const titulo = (name: string) => screen.findByRole('header', { name });
const resumen = () =>
  usarBase().base.getOptional<Record<string, unknown>>(
    'select planeados, hechos, parciales, cumplimiento from resumen_dia where fecha = ?',
    [FECHA],
  );

// Un solo recorrido, en orden: lo guardado pasa de una prueba a la siguiente.
describe('el cierre del día', () => {
  it('a la hora de cierre Hoy pasa al resumen, con lo abierto arriba (HU-HOY-13 y 15)', async () => {
    await abrirApp();
    await tocar('Explorar primero');
    await titulo('Hoy');
    const crear = (area: 'gimnasio' | 'proyectos' | 'lectura', desde: number, texto: string) =>
      crearBloque({ fecha: FECHA, tramo: { inicio: desde, fin: desde + 60 }, area, titulo: texto });
    const torso = await crear('gimnasio', h(7), 'Torso');
    const talleres = await crear('proyectos', h(10), 'Llamar a 3 talleres');
    await crear('lectura', h(17), 'Leer un libro');
    await comenzarDia(FECHA, talleres);
    const detalle = '6 de 6 ejercicios · 18 series · récord en Press de banca, 61,4 kg';
    await cerrarBloque(torso, 'hecho', { resumen: '6 de 6', detalle, minutos: 52 });
    await abrirApp();
    expect(await boton(/^Llamar a 3 talleres/)).toBeTruthy();
    expect(screen.queryByText('Tu día')).toBeNull();

    mockAhora = new Date(2026, 11, 28, 21, 0);
    await abrirApp();
    expect(await titulo('Tu día')).toBeTruthy();
    expect(screen.getByText('2 bloques sin cerrar')).toBeTruthy();
    // El foco va primero, aunque no sea lo más temprano ni lo más tarde.
    expect(screen.getAllByRole('button', { name: /^Cerrar / })[0]).toBe(
      screen.getByRole('button', { name: 'Cerrar Llamar a 3 talleres' }),
    );
    expect(screen.getByText(/lectura no suma páginas/)).toBeTruthy();
    expect(screen.getByText('Tu foco de hoy')).toBeTruthy();
    expect(screen.getByText(`Torso · ${detalle}`)).toBeTruthy();
    expect(screen.getByText('52 min')).toBeTruthy();
    expect(screen.getByText('1 de 3 bloques')).toBeTruthy();
    await waitFor(async () =>
      expect(await Notifications.getAllScheduledNotificationsAsync()).toEqual([]),
    );
  });

  it('Cerrar abre su cierre corto y al volver el resumen está al día (HU-HOY-15)', async () => {
    await abrirApp();
    await tocar('Cerrar Llamar a 3 talleres');
    await tocar('Hecho');
    expect(await screen.findByText('Foco cumplido')).toBeTruthy();
    expect(screen.getByText('1 bloque sin cerrar')).toBeTruthy();
    expect(screen.getByText(/plan cumplido al 67 %/)).toBeTruthy();
    await waitFor(async () =>
      expect(await resumen()).toEqual({ planeados: 3, hechos: 2, parciales: 0, cumplimiento: 67 }),
    );
  });

  it('se puede registrar algo más, y no cambia el plan (HU-HOY-13, criterio 3)', async () => {
    await abrirApp();
    await tocar('Registrar algo más');
    await tocar('Proyectos');
    await tocar('Guardar');
    expect(await screen.findByText('Proyectos · Hecho')).toBeTruthy();
    expect(screen.getByText('2 de 3 bloques')).toBeTruthy();
  });

  it('termina en Descansa, sin pendientes de mañana, y Hoy sigue a la mano (HU-HOY-14)', async () => {
    await abrirApp();
    await tocar('Seguir');
    expect(await titulo('Descansa')).toBeTruthy();
    expect(screen.getByText(/^Hiciste 2 de 3 bloques y cumpliste tu foco\./)).toBeTruthy();
    expect(screen.getByText(/hasta las 6:00 am/)).toBeTruthy();
    await tocar('Cerrar');
    expect(await titulo('Hoy')).toBeTruthy();
    await tocar('Ver el resumen');
    expect(await titulo('Tu día')).toBeTruthy();
  });

  it('al día siguiente lo abierto quedó sin cerrar, sin preguntar nada (HU-HOY-15)', async () => {
    mockAhora = new Date(2026, 11, 29, 4, 30);
    await abrirApp();
    await waitFor(async () =>
      expect((await leerBloquesDelDia(FECHA)).map(({ estado }) => estado)).toEqual([
        'hecho',
        'hecho',
        'sin_cerrar',
        'hecho',
      ]),
    );
    expect(await resumen()).toMatchObject({ planeados: 3, hechos: 2 });
    expect(screen.queryByText('Tu día')).toBeNull();
  });
});
