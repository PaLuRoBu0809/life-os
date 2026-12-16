import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ESTADOS_DE_SESION, useSesion } from '../application/sesion.ts';
import { guardarNombre, leerNombreGuardado } from '../application/nombreGuardado.ts';
import type { Perfil } from '../domain/perfil.ts';
import { PantallaCuenta } from './PantallaCuenta.tsx';

const USUARIO = 'usuario-a';
const PERFIL: Perfil = { userId: USUARIO, nombreVisible: 'Pablo', zonaHoraria: 'America/Bogota' };

const infraestructuraPerfil = vi.hoisted(() => ({
  leerPerfil: vi.fn(),
  actualizarPerfil: vi.fn(),
  escucharCambiosDePerfil: vi.fn(() => () => undefined),
}));
const autenticacion = vi.hoisted(() => ({ cerrarSesionEnSupabase: vi.fn() }));
vi.mock('../infrastructure/perfil.ts', () => infraestructuraPerfil);
vi.mock('../infrastructure/autenticacion.ts', () => autenticacion);
// Los recordatorios tienen su propia prueba (TarjetaRecordatorios.test.tsx).
vi.mock('@/features/recordatorios', () => ({ TarjetaRecordatorios: () => null }));

const renderizar = (clienteDeConsultas: QueryClient) =>
  render(
    <QueryClientProvider client={clienteDeConsultas}>
      <PantallaCuenta />
    </QueryClientProvider>,
  );

describe('PantallaCuenta', () => {
  beforeEach(() => {
    useSesion.setState({ estado: ESTADOS_DE_SESION.CON_SESION, userId: USUARIO }, true);
    infraestructuraPerfil.leerPerfil.mockResolvedValue(PERFIL);
    autenticacion.cerrarSesionEnSupabase.mockResolvedValue(undefined);
  });
  afterEach(() => vi.clearAllMocks());

  it('cerrar sesión vacía la caché de TanStack Query y el nombre guardado (criterio 4)', async () => {
    const clienteDeConsultas = new QueryClient();
    clienteDeConsultas.setQueryData(['otra-consulta'], { dato: 'privado' });
    guardarNombre('Pablo');
    renderizar(clienteDeConsultas);
    await screen.findByDisplayValue('Pablo');
    // Sin sesión, RLS ya no deja leer el perfil.
    autenticacion.cerrarSesionEnSupabase.mockImplementation(async () => {
      infraestructuraPerfil.leerPerfil.mockRejectedValue(new Error('sin sesión'));
    });

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));

    await waitFor(() => expect(clienteDeConsultas.getQueryData(['otra-consulta'])).toBeUndefined());
    expect(autenticacion.cerrarSesionEnSupabase).toHaveBeenCalledOnce();
    expect(leerNombreGuardado()).toBeNull();
  });

  it('guarda el nombre nuevo y escucha cambios en vivo (criterio 7)', async () => {
    infraestructuraPerfil.actualizarPerfil.mockResolvedValue({ ...PERFIL, nombreVisible: 'Pablo Luis' });
    renderizar(new QueryClient());
    const campo = await screen.findByDisplayValue('Pablo');

    await userEvent.clear(campo);
    await userEvent.type(campo, 'Pablo Luis');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(infraestructuraPerfil.actualizarPerfil).toHaveBeenCalledWith(USUARIO, { nombreVisible: 'Pablo Luis' });
    expect(await screen.findByText('Guardado')).toBeInTheDocument();
    expect(infraestructuraPerfil.escucharCambiosDePerfil).toHaveBeenCalledWith(USUARIO, expect.any(Function));
  });

  it('no guarda un nombre vacío', async () => {
    renderizar(new QueryClient());
    const campo = await screen.findByDisplayValue('Pablo');
    await userEvent.clear(campo);
    await userEvent.type(campo, ' ');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText('Escribe cómo quieres que te llamemos')).toBeInTheDocument();
    expect(infraestructuraPerfil.actualizarPerfil).not.toHaveBeenCalled();
  });
});
