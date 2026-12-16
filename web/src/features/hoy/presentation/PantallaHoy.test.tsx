import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSesion } from '@/features/cuenta/application/sesion.ts';
import { PantallaHoy } from './PantallaHoy.tsx';

vi.mock('@/features/cuenta', async (original) => ({
  ...(await original<typeof import('@/features/cuenta')>()),
  Saludo: () => null,
}));
const habitos = vi.hoisted(() => ({ leerHabitosActivos: vi.fn(), crearHabito: vi.fn(), leerObjetivosAbiertos: vi.fn() }));
const checkIns = vi.hoisted(() => ({ leerCheckInsDeRango: vi.fn(), leerCheckInsDeFecha: vi.fn(), guardarCheckIn: vi.fn() }));
const areas = vi.hoisted(() => ({ leerAreas: vi.fn(), crearArea: vi.fn() }));
vi.mock('@/features/habitos/infrastructure/habitos.ts', () => habitos);
vi.mock('@/features/check-in/infrastructure/checkIns.ts', () => checkIns);
vi.mock('@/features/areas/infrastructure/areas.ts', () => areas);

// Miércoles 16 de diciembre de 2026.
const AHORA = new Date(2026, 11, 16, 9, 0);
const gimnasio = {
  id: 'h1',
  areaId: 'a1',
  objetivoId: null,
  tipo: 'FUERZA',
  disparador: 'salgo de clase',
  accion: 'voy al gimnasio',
  dias: [1, 3, 5],
  hora: '18:00',
  meta: { descripcion: 'Sesiones por semana', valor: 3, unidad: 'sesiones', periodo: 'SEMANAL' },
  nivelPorDefecto: 'ESTANDAR',
  metricas: [],
  config: {},
  creadoEn: '2026-11-01',
};

describe('PantallaHoy (HU-06, HU-43)', () => {
  beforeEach(() => {
    useSesion.setState({ estado: 'CON_SESION', userId: 'u' }, true);
    habitos.leerHabitosActivos.mockResolvedValue([gimnasio]);
    areas.leerAreas.mockResolvedValue([{ id: 'a1', nombre: 'Salud', icono: 'FUERZA', color: 'VERDE' }]);
    checkIns.leerCheckInsDeFecha.mockResolvedValue([]);
    checkIns.leerCheckInsDeRango.mockResolvedValue([
      { habitoId: 'h1', fecha: '2026-12-07', estado: 'HECHO', energia: null, esfuerzo: null, datos: {} },
      { habitoId: 'h1', fecha: '2026-12-14', estado: 'HECHO', energia: null, esfuerzo: null, datos: {} },
    ]);
  });

  const renderizar = () => {
    const usuario = userEvent.setup();
    render(
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter>
          <PantallaHoy enlaceNuevoHabito="/habitos/nuevo" enlaceDelHabito={(id) => `/check-in/${id}`} ahora={AHORA} />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    return usuario;
  };

  it('muestra el KPI del hábito con valor, meta, barra y tendencia, y la agenda con su constancia', async () => {
    renderizar();
    const kpi = within(await screen.findByRole('listitem', { name: 'Sesiones de gimnasio' }));
    expect(kpi.getByText('/ 3')).toBeInTheDocument();
    expect(kpi.getByText('33 % de la meta')).toBeInTheDocument();
    expect(kpi.getByText('igual')).toBeInTheDocument();
    expect(await screen.findByText(/Constancia|No falles/)).toBeInTheDocument();
  });

  it('cambia a Semana con KPIs semanales y mapa de calor', async () => {
    const usuario = renderizar();
    await screen.findByRole('listitem', { name: 'Sesiones de gimnasio' });
    await usuario.click(screen.getByRole('button', { name: 'Semana' }));
    expect(screen.getByRole('heading', { name: 'Tu semana' })).toBeInTheDocument();
    expect(screen.getByText('Semana cumplida')).toBeInTheDocument();
    expect(screen.getByText('L: cumplido')).toBeInTheDocument();
    expect(screen.getByText('X: aún no llega')).toBeInTheDocument();
  });
});
