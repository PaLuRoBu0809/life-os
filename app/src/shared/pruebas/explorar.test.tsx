/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

it('"Explorar primero" abre Hoy con la tarjeta, que al cerrarla no vuelve (HU-AJU-01 y 06)', async () => {
  const abrir = async () => {
    await renderRouter('./app', { initialUrl: '/' });
    jest.useRealTimers();
  };
  await abrir();
  await fireEvent.press(await screen.findByRole('button', { name: 'Explorar primero' }));
  await waitFor(() => expect(screen).toHavePathname('/'));
  expect(await screen.findByText('Te faltan 3 pasos')).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', { name: 'Termina de configurar' }));
  await waitFor(() => expect(screen).toHavePathname('/primer-uso/areas'));

  await abrir();
  await fireEvent.press(await screen.findByRole('button', { name: 'Cerrar esta tarjeta' }));
  await waitFor(() => expect(screen.queryByText('Te faltan 3 pasos')).toBeNull());
  await abrir();
  expect(await screen.findByRole('header', { name: 'Hoy' })).toBeTruthy();
  expect(screen.queryByText('Te faltan 3 pasos')).toBeNull();
});
