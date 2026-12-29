/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

async function abrirApp(initialUrl = '/') {
  await renderRouter('./app', { initialUrl });
  // `renderRouter` pone un reloj falso, y SQLite responde en tiempo real.
  jest.useRealTimers();
}

// Un solo recorrido, en orden: lo guardado en el teléfono pasa de una prueba a la siguiente.
describe('arranque de la app', () => {
  it('la primera vez abre la portada y valida el correo', async () => {
    await abrirApp();
    await waitFor(() => expect(screen).toHavePathname('/cuenta'));
    expect(screen.getByRole('header', { name: 'Guarda tu progreso' })).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Seguir con correo' }));
    expect(screen).toHavePathname('/cuenta/correo');
    await fireEvent.changeText(screen.getByLabelText('Correo'), 'ana@');
    await fireEvent.press(screen.getByRole('button', { name: 'Enviar código' }));
    expect(await screen.findByText(/Revisa el correo/)).toBeTruthy();
  });

  it('sin cuenta entra, y desde ahí se puede crear la cuenta', async () => {
    await abrirApp();
    await waitFor(() => expect(screen).toHavePathname('/cuenta'));
    await fireEvent.press(screen.getByRole('button', { name: /^Usar sin cuenta/ }));

    await waitFor(() => expect(screen).toHavePathname('/'));
    expect(screen.getByRole('header', { name: 'Hola' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Crear mi cuenta' }));
    expect(screen).toHavePathname('/cuenta');
    expect(screen.queryByRole('button', { name: /^Usar sin cuenta/ })).toBeNull();
  });

  it('cambiar el nombre se ve al instante, sin red', async () => {
    await abrirApp();
    await fireEvent.press(await screen.findByRole('button', { name: 'Editar mi nombre' }));
    await fireEvent.changeText(screen.getByLabelText('Nombre'), '   ');
    await fireEvent.press(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText(/Escribe un nombre/)).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Nombre'), ' Ana ');
    await fireEvent.press(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByRole('header', { name: 'Hola, Ana' })).toBeTruthy();
  });

  it('la siguiente vez abre directo y recuerda el nombre', async () => {
    await abrirApp();
    expect(await screen.findByText('Solo en este teléfono')).toBeTruthy();
    expect(await screen.findByRole('header', { name: 'Hola, Ana' })).toBeTruthy();
    expect(screen).toHavePathname('/');
  });

  it('muestra el día de hoy vacío y programa un recordatorio de prueba', async () => {
    await abrirApp();
    expect(await screen.findByRole('header', { name: 'Hoy' })).toBeTruthy();
    expect(screen.getByText('Aún no tienes bloques.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Probar un recordatorio' }));
    // Según la hora en que corra la prueba, suena o cae en silencio.
    expect(await screen.findByText(/^(Sonará a las|No va a sonar)/)).toBeTruthy();
  });

  it('en desarrollo abre la muestra de componentes', async () => {
    await abrirApp('/muestra');
    await waitFor(() => expect(screen.getAllByRole('tab')).toHaveLength(5));
  });
});
