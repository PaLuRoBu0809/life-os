import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

// Un solo recorrido, en orden: lo guardado en el teléfono pasa de una prueba a la siguiente.
describe('arranque de la app', () => {
  it('la primera vez abre la portada y valida el correo', async () => {
    await renderRouter('./app');
    await waitFor(() => expect(screen).toHavePathname('/cuenta'));
    expect(screen.getByRole('header', { name: 'Guarda tu progreso' })).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Seguir con correo' }));
    expect(screen).toHavePathname('/cuenta/correo');
    await fireEvent.changeText(screen.getByLabelText('Correo'), 'ana@');
    await fireEvent.press(screen.getByRole('button', { name: 'Enviar código' }));
    expect(await screen.findByText(/Revisa el correo/)).toBeTruthy();
  });

  it('sin cuenta entra, y desde ahí se puede crear la cuenta', async () => {
    await renderRouter('./app');
    await waitFor(() => expect(screen).toHavePathname('/cuenta'));
    await fireEvent.press(screen.getByRole('button', { name: /^Usar sin cuenta/ }));

    await waitFor(() => expect(screen).toHavePathname('/'));
    expect(screen.getByRole('header', { name: 'Hola' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Crear mi cuenta' }));
    expect(screen).toHavePathname('/cuenta');
    expect(screen.queryByRole('button', { name: /^Usar sin cuenta/ })).toBeNull();
  });

  it('la siguiente vez abre directo', async () => {
    await renderRouter('./app');
    expect(await screen.findByText('Solo en este teléfono')).toBeTruthy();
    expect(screen).toHavePathname('/');
  });

  it('en desarrollo abre la muestra de componentes', async () => {
    await renderRouter('./app', { initialUrl: '/muestra' });
    await waitFor(() => expect(screen.getAllByRole('tab')).toHaveLength(5));
  });
});
