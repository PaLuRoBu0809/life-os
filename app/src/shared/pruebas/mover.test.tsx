/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
// Va primero: `expo-router/testing-library` pondría otra simulación, que olvida los valores al redibujar.
import 'react-native-reanimated';

import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { createGestureController } from 'react-native-gesture-handler/jest-utils';

import { crearBloque, leerBloque } from '@/features/hoy';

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
const elegir = (valores: { horaElegida?: number; fechaElegida?: string }) =>
  Object.assign(globalThis, valores);

async function arrastrar(gesto: string, translationY: number) {
  const control = createGestureController(gesto);
  await act(async () => {
    control.begin();
    control.activate();
    control.update({ translationY });
    control.end();
  });
}

let id = '';

// Un solo recorrido, en orden: lo guardado pasa de una prueba a la siguiente.
describe('mover y registrar', () => {
  it('se arrastra, se estira, se guarda con Listo y se deshace (HU-HOY-10)', async () => {
    await abrirApp();
    await fireEvent.press(await boton('Explorar primero'));
    await boton(/^Libre/);
    id = await crearBloque({
      fecha: FECHA,
      tramo: { inicio: h(14), fin: h(15) },
      area: 'lectura',
      titulo: 'Leer',
    });
    await boton(/^Leer/);

    // 48 dp son una hora.
    await arrastrar(`mover-${id}`, 48);
    expect(await screen.findByText('3:00 pm a 4:00 pm · 1 h')).toBeTruthy();
    await arrastrar(`estirar-${id}`, 24);
    expect(await screen.findByText('3:00 pm a 4:30 pm · 1 h 30 min')).toBeTruthy();
    await waitFor(async () =>
      expect(await leerBloque(id)).toMatchObject({ inicio: h(14), fin: h(15) }),
    );

    await fireEvent.press(await boton('Listo'));
    expect(await boton(/^Leer.*3 pm – 4:30 pm/)).toBeTruthy();
    await fireEvent.press(await boton('Deshacer'));
    expect(await boton(/^Leer.*2 pm – 3 pm/)).toBeTruthy();
  });

  it('con TalkBack se mueve desde los campos de hora', async () => {
    await abrirApp();
    await fireEvent(await boton(/^Leer/), 'accessibilityAction', {
      nativeEvent: { actionName: 'mover' },
    });
    elegir({ horaElegida: h(18) });
    await fireEvent.press(await boton('Empieza: 2:00 pm'));
    expect(await screen.findByText('6:00 pm a 7:00 pm · 1 h')).toBeTruthy();
    await fireEvent.press(await boton('Listo'));
    expect(await screen.findByText('Bloque movido a las 6:00 pm')).toBeTruthy();
    await waitFor(async () =>
      expect(await leerBloque(id)).toMatchObject({ inicio: h(18), fin: h(19) }),
    );
  });

  it('se pasa a otro día, a la misma hora si está libre, y se puede devolver', async () => {
    await abrirApp();
    await arrastrar((await boton(/^Leer/)) && `mover-${id}`, 0);
    await fireEvent.press(await boton('Pasar a otro día'));
    expect(
      await screen.findByRole('radio', {
        name: 'Mañana, martes 29 de diciembre. Hueco libre a las 6:00 pm',
      }),
    ).toBeTruthy();
    await fireEvent.press(await boton('Pasar a mañana'));
    expect(await screen.findByText('Pasado al martes 29 de diciembre')).toBeTruthy();
    await waitFor(async () => expect(await leerBloque(id)).toMatchObject({ estado: 'movido' }));
    await fireEvent.press(await boton('Deshacer'));
    expect(await boton(/^Leer/)).toBeTruthy();
  });

  it('se elige otra fecha, o se quita de hoy', async () => {
    await abrirApp();
    await arrastrar((await boton(/^Leer/)) && `mover-${id}`, 0);
    await fireEvent.press(await boton('Pasar a otro día'));
    await fireEvent.press(await screen.findByRole('radio', { name: 'Elegir otro día y hora' }));
    elegir({ fechaElegida: '2027-01-04' });
    await fireEvent.press(await boton(/^Día: /));
    expect(await boton('Día: Lunes 4 de enero')).toBeTruthy();
    await fireEvent.press(await boton('Quitarlo de hoy'));
    expect(await screen.findByText('Quitado de hoy')).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole('button', { name: /^Leer/ })).toBeNull());
    await waitFor(async () => expect(await leerBloque(id)).toMatchObject({ estado: 'quitado' }));
  });

  it('lo que hice fuera del plan queda hecho a su hora (HU-HOY-12)', async () => {
    await abrirApp();
    await fireEvent.press(await boton('Registrar algo que hice'));
    await fireEvent.press(await boton('Proyectos'));
    await fireEvent.changeText(screen.getByLabelText(/^Cuéntalo/), 'Llamar al taller');
    await fireEvent.press(await boton('Guardar'));
    expect(await boton('Llamar al taller, Proyectos, 9:30 am – 10 am, Hecho, hecho')).toBeTruthy();
  });
});
