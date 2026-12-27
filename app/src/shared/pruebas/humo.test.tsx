import { renderRouter, screen } from 'expo-router/testing-library';

describe('arranque de la app', () => {
  it('abre la ruta inicial y muestra el nombre de la app', async () => {
    await renderRouter('./app');

    expect(screen).toHavePathname('/');
    expect(screen.getByRole('header', { name: 'Life OS' })).toBeTruthy();
  });
});
