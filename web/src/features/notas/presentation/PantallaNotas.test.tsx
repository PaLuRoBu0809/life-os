import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Nota } from '../domain/nota.ts';
import { PantallaNotas } from './PantallaNotas.tsx';

const infraestructura = vi.hoisted(() => ({ leerNotas: vi.fn(), buscarNotas: vi.fn(), guardarNota: vi.fn(), borrarNota: vi.fn() }));
vi.mock('../infrastructure/notas.ts', () => infraestructura);

const nota = (cambios: Partial<Nota>): Nota => ({
  id: 'n1',
  titulo: '',
  idea: 'Probar RLS con dos usuarios',
  cuerpo: '',
  resumen: '',
  explicaloSimple: '',
  etiquetas: ['supabase'],
  entidad: null,
  entidadId: null,
  actualizadoEn: '2026-12-16T10:00:00Z',
  ...cambios,
});

function montar() {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <PantallaNotas userId="u" describirEnlace={({ entidadId }) => (entidadId === 'l1' ? { texto: 'Hábitos atómicos', camino: '/lectura/libros/l1' } : null)} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

describe('PantallaNotas (HU-73, 74)', () => {
  beforeEach(() => {
    infraestructura.leerNotas.mockResolvedValue([
      nota({}),
      nota({ id: 'n2', idea: 'Sistemas, no metas', entidad: 'LIBRO', entidadId: 'l1' }),
      nota({ id: 'n3', idea: 'Idea del libro borrado', entidad: 'LIBRO', entidadId: null }),
    ]);
  });
  afterEach(() => vi.clearAllMocks());

  it('sin título usa la primera línea de la idea; muestra el enlace o "Sin enlace"', async () => {
    montar();
    const lista = await screen.findByRole('list', { name: 'Tus notas' });
    expect((await within(lista).findAllByText('Probar RLS con dos usuarios')).length).toBeGreaterThan(0);
    expect(within(lista).getByRole('link', { name: 'Libro: Hábitos atómicos' })).toHaveAttribute('href', '/lectura/libros/l1');
    expect(within(lista).getByText('Sin enlace')).toBeInTheDocument();
  });

  it('HU-75: "Explícalo simple" aparece destacado y la app puede agregar acciones a cada nota', async () => {
    infraestructura.leerNotas.mockResolvedValue([nota({ explicaloSimple: 'Copiar dimensiones para operar arreglos distintos' })]);
    render(
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter>
          <PantallaNotas userId="u" describirEnlace={() => null} accionesDeNota={(actual) => <button type="button">Acción de {actual.id}</button>} />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(await screen.findByText('Copiar dimensiones para operar arreglos distintos')).toBeInTheDocument();
    expect(screen.getByText('Explícalo simple:')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Acción de n1' })).toBeInTheDocument();
  });

  it('busca y resalta lo encontrado (HU-74)', async () => {
    infraestructura.buscarNotas.mockResolvedValue([nota({})]);
    const usuario = montar();
    await usuario.type(screen.getByLabelText('Buscar en tus notas'), 'rls usuarios');
    const resultados = await screen.findByRole('list', { name: 'Resultados' });
    expect(infraestructura.buscarNotas).toHaveBeenLastCalledWith('rls usuarios');
    const marcas = await within(resultados).findAllByText((_, elemento) => elemento?.tagName === 'MARK');
    expect(marcas.map((marca) => marca.textContent)).toEqual(expect.arrayContaining(['RLS', 'usuarios']));
  });

  it('una nota nueva desde Notas queda suelta (HU-73)', async () => {
    infraestructura.guardarNota.mockResolvedValue(nota({ id: 'n4', idea: 'Nueva' }));
    const usuario = montar();
    await usuario.click(await screen.findByRole('button', { name: 'Nueva nota' }));
    await usuario.click(screen.getByRole('button', { name: 'Guardar nota' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Escribe al menos la idea');
    await usuario.type(screen.getByLabelText('Idea'), 'Nueva');
    await usuario.type(screen.getByLabelText('Etiquetas (separadas por comas)'), 'Ideas, ideas');
    await usuario.click(screen.getByRole('button', { name: 'Guardar nota' }));
    expect(infraestructura.guardarNota).toHaveBeenCalledWith(null, expect.objectContaining({ idea: 'Nueva', etiquetas: ['ideas'] }), null);
  });
});
