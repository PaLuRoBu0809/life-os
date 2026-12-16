import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TarjetaRecordatorios } from './TarjetaRecordatorios.tsx';

const navegador = vi.hoisted(() => ({
  soportaPush: vi.fn(() => true),
  permisoActual: vi.fn((): NotificationPermission => 'default'),
  suscripcionActual: vi.fn(),
  suscribir: vi.fn(),
  describirDispositivo: vi.fn(() => 'Android'),
}));
const infraestructura = vi.hoisted(() => ({ leerPreferencias: vi.fn(), guardarPreferencias: vi.fn(), guardarSuscripcion: vi.fn(), borrarSuscripcion: vi.fn() }));
vi.mock('../infrastructure/navegador.ts', () => navegador);
vi.mock('../infrastructure/recordatorios.ts', () => infraestructura);

function montar() {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <TarjetaRecordatorios userId="u" />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

describe('TarjetaRecordatorios (HU-09, 10)', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_VAPID_PUBLIC_KEY', 'AQID');
    navegador.suscripcionActual.mockResolvedValue(null);
    infraestructura.leerPreferencias.mockResolvedValue({ limiteDiario: 4, silencioDesde: '22:00', silencioHasta: '07:00' });
    infraestructura.guardarPreferencias.mockImplementation((_userId: string, preferencias: unknown) => Promise.resolve(preferencias));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it('activa los recordatorios tras un toque y guarda la suscripción', async () => {
    const suscripcion = { endpoint: 'https://push.ejemplo/1', toJSON: () => ({ endpoint: 'https://push.ejemplo/1', keys: { p256dh: 'p', auth: 'a' } }) };
    navegador.suscribir.mockResolvedValue(suscripcion);
    navegador.permisoActual.mockReturnValue('default');
    const usuario = montar();
    await usuario.click(await screen.findByRole('button', { name: 'Activar recordatorios' }));
    expect(navegador.suscribir).toHaveBeenCalledWith('AQID');
    expect(infraestructura.guardarSuscripcion).toHaveBeenCalledWith({ endpoint: 'https://push.ejemplo/1', keys: { p256dh: 'p', auth: 'a' } }, 'Android');
  });

  it('muestra el límite de 4 y el silencio 22:00–07:00 por defecto y los guarda (HU-10)', async () => {
    const usuario = montar();
    const limite = await screen.findByLabelText('Máximo de avisos al día');
    expect(limite).toHaveValue(4);
    expect(screen.getByLabelText('Silencio desde')).toHaveValue('22:00');
    await usuario.clear(limite);
    await usuario.type(limite, '25');
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Máximo 20 al día');
    await usuario.clear(limite);
    await usuario.type(limite, '3');
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(infraestructura.guardarPreferencias).toHaveBeenCalledWith('u', { limiteDiario: 3, silencioDesde: '22:00', silencioHasta: '07:00' });
  });

  it('sin llave VAPID avisa que aún no están configurados', async () => {
    vi.stubEnv('VITE_VAPID_PUBLIC_KEY', '');
    montar();
    expect(await screen.findByText('Los recordatorios aún no están configurados en esta versión de la app.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Activar recordatorios' })).not.toBeInTheDocument();
  });
});
