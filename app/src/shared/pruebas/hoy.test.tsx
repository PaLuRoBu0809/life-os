/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { crearBloque } from '@/features/hoy';
import { usarBase } from '@/shared/datos';

const FECHA = '2026-12-28';
const h = (hora: number, minuto = 0) => hora * 60 + minuto;

jest.mock('@/shared/fechas/usar-ahora', () => ({
  useAhora: () => new Date(2026, 11, 28, 10, 2),
  ahoraMismo: () => new Date(2026, 11, 28, 10, 2),
}));

async function abrirApp() {
  await renderRouter('./app', { initialUrl: '/' });
  jest.useRealTimers();
}
const boton = (name: string | RegExp) => screen.findByRole('button', { name });

// Un solo recorrido, en orden: lo guardado pasa de una prueba a la siguiente.
describe('Hoy en vivo', () => {
  it('un rato libre se toca y se llena con un bloque (HU-HOY-09)', async () => {
    await abrirApp();
    await fireEvent.press(await boton('Explorar primero'));
    expect(await screen.findByText('Lunes 28 de diciembre')).toBeTruthy();
    expect(screen.getByLabelText('Ahora: 10:02 am')).toBeTruthy();

    await fireEvent.press(await boton('Libre, 10:05 am – 9 pm, 10 h 55 min'));
    await fireEvent.press(await boton('Dejarlo libre'));
    expect(await usarBase().base.getAll('select id from bloque')).toEqual([]);

    await fireEvent.press(await boton(/^Libre, 10:05 am/));
    await fireEvent.press(await boton('Lectura'));
    await fireEvent.changeText(screen.getByLabelText(/^¿Qué vas a hacer/), 'Leer un libro');
    await fireEvent.press(await boton('Crear bloque'));
    expect(
      await boton('Leer un libro, Lectura, 10:05 am – 11:05 am, Lectura, planeado'),
    ).toBeTruthy();
    expect(await boton('Libre, 11:05 am – 9 pm, 9 h 55 min')).toBeTruthy();
    expect(screen.getByText(/^0 de 1/)).toBeTruthy();
  });

  it('se toca, se cierra y muestra su resultado; después se corrige (HU-HOY-07 y 08)', async () => {
    await abrirApp();
    await fireEvent.press(await boton(/^Leer un libro/));
    await fireEvent.press(await boton('En parte'));
    // Era el último del día: Hoy pasa al resumen (HU-HOY-13).
    expect(await screen.findByRole('header', { name: 'Tu día' })).toBeTruthy();
    await fireEvent.press(await boton('Ver el día'));
    await fireEvent.press(await boton(/^Leer un libro.*En parte, hecho en parte$/));
    expect(await screen.findByText('LO QUE REGISTRASTE')).toBeTruthy();
    await fireEvent.press(await boton('Corregir'));
    await fireEvent.press(await boton('Hecho'));
    expect(await boton(/^Leer un libro.*Hecho, hecho$/)).toBeTruthy();
    expect(screen.getByText(/^1 de 1 bloque hecho/)).toBeTruthy();
  });

  it('avisa un cruce, no mueve nada solo y mueve al aceptar (HU-HOY-11)', async () => {
    await abrirApp();
    await boton(/^Leer un libro/);
    const bloque = { fecha: FECHA, area: 'proyectos' } as const;
    await crearBloque({ ...bloque, tramo: { inicio: h(14), fin: h(15) }, titulo: 'Uno' });
    await crearBloque({ ...bloque, tramo: { inicio: h(14, 30), fin: h(16) }, titulo: 'Dos' });
    expect(await screen.findByText(/«Uno» y «Dos»\. «Dos» cabe a las 3:00 pm/)).toBeTruthy();
    expect(await boton(/^Dos, .*2:30 pm.*se cruza con otro bloque$/)).toBeTruthy();

    await fireEvent.press(await boton('Dejar así'));
    await waitFor(() => expect(screen.queryByText('Se cruzan 2 bloques')).toBeNull());
    expect(await boton(/^Dos, .*2:30 pm/)).toBeTruthy();

    await abrirApp();
    await fireEvent.press(await boton('Mover a 3:00 pm'));
    expect(await boton('Dos, Proyectos, 3 pm – 4:30 pm, Proyectos, planeado')).toBeTruthy();
    expect(screen.queryByText('Se cruzan 2 bloques')).toBeNull();
  });

  it('las cinco pestañas abren', async () => {
    await abrirApp();
    await fireEvent.press(await screen.findByRole('tab', { name: 'Gimnasio' }));
    expect(await screen.findByRole('header', { name: 'Tus datos de partida' })).toBeTruthy();
    for (const nombre of ['Proyectos', 'Aprendizaje', 'Lectura']) {
      await fireEvent.press(await screen.findByRole('tab', { name: nombre }));
      expect(await screen.findByRole('header', { name: nombre })).toBeTruthy();
    }
    await fireEvent.press(screen.getByRole('tab', { name: 'Hoy' }));
    expect(await screen.findByRole('header', { name: 'Hoy' })).toBeTruthy();
  });
});
