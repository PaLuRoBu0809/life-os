import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Libro } from '../domain/libro.ts';
import { FormularioLectura } from './FormularioLectura.tsx';

const infraestructura = vi.hoisted(() => ({ leerLibros: vi.fn(), crearLibro: vi.fn(), marcarTerminado: vi.fn() }));
vi.mock('../infrastructure/lectura.ts', () => infraestructura);

const LIBRO: Libro = {
  id: '00000000-0000-4000-8000-00000000000a',
  titulo: 'Hábitos atómicos',
  autor: 'James Clear',
  paginasTotal: 320,
  terminadoEn: null,
  sesiones: [{ checkInId: 'c1', fecha: '2026-12-14', minutos: 20, paginaFinal: 80, capitulo: null, ideaClave: null, comoLoAplico: null, citas: [] }],
};

function montar(alCambiar = vi.fn()) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <FormularioLectura userId="u" habitoId="h" config={{}} fecha="2026-12-16" datos={null} alCambiar={alCambiar} />
    </QueryClientProvider>,
  );
  return alCambiar;
}

describe('FormularioLectura (HU-30, 31, 69)', () => {
  afterEach(() => vi.clearAllMocks());

  it('elige el libro que está leyendo y muestra dónde iba (25 %)', async () => {
    infraestructura.leerLibros.mockResolvedValue([LIBRO]);
    montar();
    expect(await screen.findByLabelText('Libro')).toHaveValue(LIBRO.id);
    expect(screen.getByText('Ibas en la página 80 de 320 (25 %).')).toBeInTheDocument();
  });

  it('una página menor que la anterior es un error (HU-31)', async () => {
    infraestructura.leerLibros.mockResolvedValue([LIBRO]);
    const usuario = userEvent.setup();
    const alCambiar = montar();
    await usuario.type(await screen.findByLabelText('Minutos'), '20');
    await usuario.type(screen.getByLabelText('Página final'), '60');
    expect(alCambiar).toHaveBeenLastCalledWith(expect.objectContaining({ paginaFinal: 60 }), 'La página final no puede ser menor que la anterior (80)');
    await usuario.clear(screen.getByLabelText('Página final'));
    await usuario.type(screen.getByLabelText('Página final'), '120');
    expect(alCambiar).toHaveBeenLastCalledWith(expect.objectContaining({ libroId: LIBRO.id, minutos: 20, paginaFinal: 120, libroTerminado: false }), null);
  });

  it('sin idea clave la pide una vez, sin bloquear (HU-31)', async () => {
    infraestructura.leerLibros.mockResolvedValue([LIBRO]);
    montar();
    expect(await screen.findByText('Resume en 2 frases sin mirar el libro: así se te queda.')).toBeInTheDocument();
  });

  it('sin libros, pide agregar uno y lo elige (HU-30)', async () => {
    infraestructura.leerLibros.mockResolvedValue([]);
    infraestructura.crearLibro.mockResolvedValue({ ...LIBRO, sesiones: [] });
    const usuario = userEvent.setup();
    const alCambiar = montar();
    expect(await screen.findByText('Agrega el libro que estás leyendo')).toBeInTheDocument();
    expect(alCambiar).toHaveBeenCalledWith(expect.anything(), 'Elige un libro');
    await usuario.type(screen.getByLabelText('Título'), 'Hábitos atómicos');
    await usuario.type(screen.getByLabelText('Páginas'), '320');
    await usuario.click(screen.getByRole('button', { name: 'Agregar libro' }));
    expect(await screen.findByLabelText('Libro')).toHaveValue(LIBRO.id);
  });
});
