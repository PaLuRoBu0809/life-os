import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Habito } from '../domain/habito.ts';
import { HabitosDeHoy } from './HabitosDeHoy.tsx';

const LUNES = new Date(2026, 11, 14);

const base: Omit<Habito, 'id' | 'accion' | 'disparador' | 'dias' | 'hora'> = {
  areaId: 'area-salud',
  objetivoId: null,
  tipo: 'FUERZA',
  meta: { descripcion: 'Sesiones por semana', valor: 3, unidad: 'sesiones', periodo: 'SEMANAL' },
  nivelPorDefecto: 'ESTANDAR',
  metricas: [],
  config: {},
  creadoEn: '2026-11-01',
};

const infraestructuraHabitos = vi.hoisted(() => ({
  leerHabitosActivos: vi.fn(),
  crearHabito: vi.fn(),
  leerObjetivosAbiertos: vi.fn(),
}));
const infraestructuraAreas = vi.hoisted(() => ({ leerAreas: vi.fn(), crearArea: vi.fn() }));
vi.mock('../infrastructure/habitos.ts', () => infraestructuraHabitos);
vi.mock('@/features/areas/infrastructure/areas.ts', () => infraestructuraAreas);

const renderizar = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <HabitosDeHoy userId="usuario-a" enlaceNuevoHabito="/habitos/nuevo" hoy={LUNES} />
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe('HabitosDeHoy (spec 003, criterio 8)', () => {
  beforeEach(() => {
    infraestructuraAreas.leerAreas.mockResolvedValue([{ id: 'area-salud', nombre: 'Salud', icono: 'SALUD', color: 'VERDE' }]);
  });
  afterEach(() => vi.clearAllMocks());

  it('muestra como frase solo los hábitos que tocan hoy, con su hora', async () => {
    infraestructuraHabitos.leerHabitosActivos.mockResolvedValue([
      { ...base, id: 'h1', disparador: 'salgo de clase', accion: 'voy al gimnasio', dias: [1, 3, 5], hora: '18:30' },
      { ...base, id: 'h2', disparador: '', accion: 'correr', dias: [6], hora: null },
    ]);
    renderizar();
    const lista = await screen.findByRole('list', { name: 'Hábitos de hoy' });
    expect(within(lista).getByText('Si salgo de clase, entonces voy al gimnasio')).toBeInTheDocument();
    expect(within(lista).getByText('18:30')).toBeInTheDocument();
    expect(within(lista).queryByText('Correr')).not.toBeInTheDocument();
  });

  it('sin hábitos invita a crear el primero', async () => {
    infraestructuraHabitos.leerHabitosActivos.mockResolvedValue([]);
    renderizar();
    expect(await screen.findByText(/Todavía no tienes hábitos/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Nuevo hábito' })).toHaveAttribute('href', '/habitos/nuevo');
  });

  it('si no carga, lo dice en español claro', async () => {
    infraestructuraHabitos.leerHabitosActivos.mockRejectedValue(new Error('sin red'));
    renderizar();
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar tus hábitos');
  });
});
