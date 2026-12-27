import { fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

describe('arranque de la app', () => {
  it('abre la ruta inicial y muestra el nombre de la app', async () => {
    await renderRouter('./app');

    expect(screen).toHavePathname('/');
    expect(screen.getByRole('header', { name: 'Life OS' })).toBeTruthy();
  });

  it('en desarrollo abre la muestra de componentes', async () => {
    await renderRouter('./app');

    await fireEvent.press(screen.getByRole('button', { name: 'Ver componentes' }));

    expect(screen).toHavePathname('/muestra');
    expect(screen.getAllByRole('tab')).toHaveLength(5);
  });
});
