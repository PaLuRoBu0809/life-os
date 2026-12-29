/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import { fireEvent, waitFor } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import { renderRouter, screen } from 'expo-router/testing-library';

async function abrirApp(initialUrl = '/') {
  await renderRouter('./app', { initialUrl });
  // `renderRouter` pone un reloj falso, y SQLite responde en tiempo real.
  jest.useRealTimers();
}

// Un solo recorrido, en orden: lo guardado en el teléfono pasa de una prueba a la siguiente.
describe('arranque de la app', () => {
  it('la primera vez abre la bienvenida, sigue por la cuenta y valida el correo', async () => {
    await abrirApp();
    expect(await screen.findByText(/unos 3 minutos/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Explorar primero' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Empezar' }));
    await waitFor(() => expect(screen).toHavePathname('/cuenta'));

    await fireEvent.press(screen.getByRole('button', { name: 'Seguir con correo' }));
    expect(screen).toHavePathname('/cuenta/correo');
    await fireEvent.changeText(screen.getByLabelText('Correo'), 'ana@');
    await fireEvent.press(screen.getByRole('button', { name: 'Enviar código' }));
    expect(await screen.findByText(/Revisa el correo/)).toBeTruthy();
  });

  it('sin cuenta sigue el recorrido y deja elegir áreas (HU-AJU-02)', async () => {
    await abrirApp();
    await fireEvent.press(await screen.findByRole('button', { name: 'Empezar' }));
    await fireEvent.press(await screen.findByRole('button', { name: /^Usar sin cuenta/ }));

    expect(await screen.findByRole('header', { name: '¿Qué quieres organizar?' })).toBeTruthy();
    expect(screen.getByLabelText('Paso 2 de 4')).toBeTruthy();
    const areas = screen.getAllByRole('switch');
    expect(areas).toHaveLength(4);
    for (const area of areas) expect(area).not.toBeChecked();
    expect(screen.getByText(/^Ninguna activa/)).toBeTruthy();

    await fireEvent.press(screen.getByRole('switch', { name: /^Gimnasio/ }));
    expect(screen.queryByText(/^Ninguna activa/)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Seguir' }));
    await waitFor(() => expect(screen).toHavePathname('/primer-uso/horario'));
  });

  it('retoma en el horario, que pide la hora de despertar (HU-AJU-03)', async () => {
    await abrirApp();
    expect(await screen.findByRole('header', { name: 'Tu horario' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cierro el día: 9:00 pm' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Seguir' }));
    expect(await screen.findByText('Elige a qué hora te despiertas.')).toBeTruthy();

    Object.assign(globalThis, { horaElegida: 6 * 60 });
    await fireEvent.press(screen.getByRole('button', { name: 'Me despierto: Elegir' }));
    expect(screen.getByRole('button', { name: 'Me despierto: 6:00 am' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('switch', { name: /^Distinto el fin de semana/ }));
    expect(screen.getByText('Sábado y domingo')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Seguir' }));
    await waitFor(() => expect(screen).toHavePathname('/primer-uso/avisos'));
  });

  it('explica qué suena; "Ahora no" lo deja pendiente en Hoy (HU-AJU-05 y 06)', async () => {
    await abrirApp();
    expect(await screen.findByText('Máximo 5 al día')).toBeTruthy();
    expect(screen.getByText(/entre 10:00 pm y 6:00 am/)).toBeTruthy();
    for (const aviso of ['Antes de cada bloque', 'Repasos del día', 'Lectura']) {
      expect(screen.getByText(aviso)).toBeTruthy();
    }
    await fireEvent.press(screen.getByRole('button', { name: 'Ahora no' }));
    await waitFor(() => expect(screen).toHavePathname('/'));
    expect(await screen.findByText('Te falta 1 paso')).toBeTruthy();
  });

  it('si Android niega el permiso, lo explica y el paso queda hecho', async () => {
    jest
      .mocked(Notifications.requestPermissionsAsync)
      .mockResolvedValueOnce({ granted: false } as never);
    await abrirApp();
    await fireEvent.press(await screen.findByRole('button', { name: 'Termina de configurar' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Permitir avisos' }));
    expect(await screen.findByText('Los avisos no van a sonar')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Listo' }));
    await waitFor(() => expect(screen).toHavePathname('/'));
    await waitFor(() => expect(screen.queryByText('Te falta 1 paso')).toBeNull());
  });

  it('desde Hoy se puede crear la cuenta después', async () => {
    await abrirApp();
    await fireEvent.press(await screen.findByRole('button', { name: 'Perfil' }));
    expect(await screen.findByRole('header', { name: 'Hola' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Crear mi cuenta' }));
    expect(screen).toHavePathname('/cuenta');
    expect(screen.queryByRole('button', { name: /^Usar sin cuenta/ })).toBeNull();
  });

  it('cambiar el nombre se ve al instante, sin red', async () => {
    await abrirApp('/perfil');
    await fireEvent.press(await screen.findByRole('button', { name: 'Editar mi nombre' }));
    await fireEvent.changeText(screen.getByLabelText('Nombre'), '   ');
    await fireEvent.press(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText(/Escribe un nombre/)).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Nombre'), ' Ana ');
    await fireEvent.press(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByRole('header', { name: 'Hola, Ana' })).toBeTruthy();
  });

  it('la siguiente vez abre directo en Hoy y recuerda el nombre', async () => {
    await abrirApp();
    expect(await screen.findByRole('header', { name: 'Hoy' })).toBeTruthy();
    expect(screen.getByText(/^Aún no tienes bloques/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Perfil' }));
    expect(await screen.findByRole('header', { name: 'Hola, Ana' })).toBeTruthy();
    expect(screen.getByText('Solo en este teléfono')).toBeTruthy();
  });

  it('programa un recordatorio de prueba', async () => {
    await abrirApp('/perfil');
    await fireEvent.press(await screen.findByRole('button', { name: 'Probar un recordatorio' }));
    // Según la hora en que corra la prueba, suena o cae en silencio.
    expect(await screen.findByText(/^(Sonará a las|No va a sonar)/)).toBeTruthy();
  });

  it('en desarrollo abre la muestra de componentes', async () => {
    await abrirApp('/muestra');
    await waitFor(() => expect(screen.getAllByRole('tab')).toHaveLength(5));
  });
});
