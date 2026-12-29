/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import { fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { cerrarBloque, comenzarDia, crearBloque } from '@/features/hoy';
import { guardarFila, idDeArea, usarBase } from '@/shared/datos';
import { sumarDias } from '@/shared/fechas/momento';

const HOY = '2026-12-28';

const mockAhora = new Date(2026, 11, 28, 10);
jest.mock('@/shared/fechas/usar-ahora', () => ({
  useAhora: () => mockAhora,
  ahoraMismo: () => mockAhora,
}));

async function abrirApp() {
  await renderRouter('./app', { initialUrl: '/' });
  jest.useRealTimers();
}
const tocar = async (name: string | RegExp) =>
  fireEvent.press(await screen.findByRole('button', { name }));
const crear = (area: 'gimnasio' | 'lectura', hace: number) =>
  crearBloque({ fecha: sumarDias(HOY, -hace), tramo: { inicio: 600, fin: 660 }, area });

// Un solo recorrido, en orden: lo guardado pasa de una prueba a la siguiente.
describe('la constancia en Hoy', () => {
  it('sin nada planeado no se muestra; con días pasados dice el % de 28 días', async () => {
    await abrirApp();
    await tocar('Explorar primero');
    await screen.findByRole('header', { name: 'Hoy' });
    expect(screen.queryByText('Constancia')).toBeNull();

    await cerrarBloque(await crear('gimnasio', 1), 'hecho');
    await cerrarBloque(await crear('gimnasio', 2), 'hecho');
    await cerrarBloque(await crear('lectura', 3), 'parcial');
    // Se olvidó cerrarlo: al abrir la app queda "sin cerrar".
    await crear('lectura', 28);
    // Uno más viejo que 28 días ya no entra.
    await crear('lectura', 30);
    await abrirApp();
    expect(await screen.findByText('63 %')).toBeTruthy();
    expect(screen.getByText('2,5 de 4 bloques en 28 días')).toBeTruthy();
  });

  it('lo que falta por hacer hoy no resta hasta cerrar el día', async () => {
    const id = await crear('gimnasio', 0);
    await comenzarDia(HOY, null);
    await abrirApp();
    expect(await screen.findByText('63 %')).toBeTruthy();
    await cerrarBloque(id, 'no_hecho');
    await tocar('Ver el día');
    // Entra hoy y sale el día 28: 2,5 de 4.
    expect(await screen.findByText('2,5 de 4 bloques en 28 días')).toBeTruthy();
    await cerrarBloque(id, 'hecho');
    expect(await screen.findByText('88 %')).toBeTruthy();
  });

  it('un área en pausa deja de contar desde ese día (A6)', async () => {
    await abrirApp();
    await guardarFila('area_config', idDeArea(usarBase().dueno, 'lectura'), {
      area: 'lectura',
      estado: 'pausa',
      pausada_desde: sumarDias(HOY, -5),
    });
    // El 100 % puede salir antes, mientras se guarda el resumen de hoy.
    expect(await screen.findByText('3 de 3 bloques en 28 días')).toBeTruthy();
    expect(screen.getByText('100 %')).toBeTruthy();
  });
});
