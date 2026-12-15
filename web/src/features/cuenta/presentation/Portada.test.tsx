import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Portada } from './Portada.tsx';

const autenticacion = vi.hoisted(() => ({
  iniciarConGoogle: vi.fn<() => Promise<void>>(),
  enviarEnlaceMagico: vi.fn<(correo: string, zona: string) => Promise<void>>(),
}));
vi.mock('../infrastructure/autenticacion.ts', () => autenticacion);

const renderizar = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}>
      <Portada />
    </QueryClientProvider>,
  );

describe('Portada (spec 001, criterio 1)', () => {
  beforeEach(() => {
    autenticacion.iniciarConGoogle.mockResolvedValue();
    autenticacion.enviarEnlaceMagico.mockResolvedValue();
  });
  afterEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, '', '/');
  });

  it('muestra las dos formas de entrar y ningún dato', () => {
    renderizar();
    expect(screen.getByRole('button', { name: 'Continuar con Google' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Recibir enlace por correo' })).toBeInTheDocument();
    expect(screen.queryByText(/Hola/)).not.toBeInTheDocument();
  });

  it('Google abre el inicio de sesión', async () => {
    renderizar();
    await userEvent.click(screen.getByRole('button', { name: 'Continuar con Google' }));
    expect(autenticacion.iniciarConGoogle).toHaveBeenCalledOnce();
  });

  it('envía el enlace con la zona horaria del navegador y confirma', async () => {
    renderizar();
    await userEvent.type(screen.getByLabelText('Tu correo'), 'pablo@correo.com');
    await userEvent.click(screen.getByRole('button', { name: 'Recibir enlace por correo' }));
    expect(autenticacion.enviarEnlaceMagico).toHaveBeenCalledWith(
      'pablo@correo.com',
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    );
    expect(await screen.findByRole('status')).toHaveTextContent('Te enviamos un enlace a pablo@correo.com');
  });

  it('no envía un correo incompleto', async () => {
    renderizar();
    await userEvent.type(screen.getByLabelText('Tu correo'), 'pablo@');
    await userEvent.click(screen.getByRole('button', { name: 'Recibir enlace por correo' }));
    expect(await screen.findByText('Revisa el correo: parece incompleto')).toBeInTheDocument();
    expect(autenticacion.enviarEnlaceMagico).not.toHaveBeenCalled();
  });

  it('explica cuando el envío falla', async () => {
    autenticacion.enviarEnlaceMagico.mockRejectedValue(new Error('red'));
    renderizar();
    await userEvent.type(screen.getByLabelText('Tu correo'), 'pablo@correo.com');
    await userEvent.click(screen.getByRole('button', { name: 'Recibir enlace por correo' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos enviar el enlace');
  });

  it('avisa que el enlace venció y limpia la URL', () => {
    window.history.replaceState(null, '', '/#error=access_denied&error_code=otp_expired');
    renderizar();
    expect(screen.getByRole('alert')).toHaveTextContent('El enlace venció; pide uno nuevo.');
    expect(window.location.hash).toBe('');
  });

  it('Google cancelado vuelve a la portada sin error', () => {
    window.history.replaceState(null, '', '/?error=access_denied');
    renderizar();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
