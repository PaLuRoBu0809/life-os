import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PantallaAreas } from './PantallaAreas.tsx';

const infraestructura = vi.hoisted(() => ({ leerAreas: vi.fn(), crearArea: vi.fn() }));
vi.mock('../infrastructure/areas.ts', () => infraestructura);

const renderizar = () => {
  const usuario = userEvent.setup();
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <PantallaAreas userId="usuario-a" enlaceNuevoHabito={(areaId) => `/habitos/nuevo?area=${areaId}`} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return usuario;
};

describe('PantallaAreas (HU-14, spec 003)', () => {
  afterEach(() => vi.clearAllMocks());

  it('crea un área con nombre, ícono y color y la muestra sin recargar (criterio 1)', async () => {
    infraestructura.leerAreas.mockResolvedValue([]);
    infraestructura.crearArea.mockImplementation((nueva: object) => Promise.resolve({ ...nueva, id: 'a1' }));
    const usuario = renderizar();
    expect(await screen.findByText(/Aún no tienes áreas/)).toBeInTheDocument();

    await usuario.type(screen.getByLabelText('Nombre del área'), 'Universidad');
    await usuario.click(screen.getByRole('button', { name: 'Estudio' }));
    await usuario.click(screen.getByRole('button', { name: 'Azul' }));
    await usuario.click(screen.getByRole('button', { name: 'Crear área' }));

    expect(await screen.findByText('Universidad')).toBeInTheDocument();
    expect(infraestructura.crearArea).toHaveBeenCalledWith({ nombre: 'Universidad', icono: 'ESTUDIO', color: 'AZUL' });
    expect(screen.getByRole('link', { name: 'Nuevo hábito en Universidad' })).toHaveAttribute('href', '/habitos/nuevo?area=a1');
  });

  it('no guarda un nombre vacío y muestra el error en el campo (criterio 2)', async () => {
    infraestructura.leerAreas.mockResolvedValue([]);
    const usuario = renderizar();
    await usuario.click(await screen.findByRole('button', { name: 'Crear área' }));
    expect(await screen.findByText('Escribe un nombre para el área')).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre del área')).toHaveAttribute('aria-invalid', 'true');
    expect(infraestructura.crearArea).not.toHaveBeenCalled();
  });
});
