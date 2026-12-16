import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PantallaProgreso } from './PantallaProgreso.tsx';

const habitos = vi.hoisted(() => ({ leerHabitosActivos: vi.fn(), crearHabito: vi.fn(), leerObjetivosAbiertos: vi.fn() }));
const checkIns = vi.hoisted(() => ({ leerCheckInsDeRango: vi.fn(), leerCheckInsDeFecha: vi.fn(), guardarCheckIn: vi.fn() }));
vi.mock('@/features/habitos/infrastructure/habitos.ts', () => habitos);
vi.mock('@/features/check-in/infrastructure/checkIns.ts', () => checkIns);

const habito = {
  id: 'h1',
  areaId: 'a',
  objetivoId: null,
  tipo: 'FUERZA',
  disparador: '',
  accion: 'Ir al gimnasio',
  dias: [1, 3, 5],
  hora: null,
  meta: { descripcion: 'Sesiones por semana', valor: 3, unidad: 'sesiones', periodo: 'SEMANAL' },
  nivelPorDefecto: 'ESTANDAR',
  metricas: [],
  config: {},
  creadoEn: '2026-01-01',
};

describe('PantallaProgreso (HU-39)', () => {
  it('muestra el % de 28 días y avisa con dos fallos seguidos, sin contador que vuelve a cero', async () => {
    habitos.leerHabitosActivos.mockResolvedValue([habito]);
    checkIns.leerCheckInsDeRango.mockResolvedValue([
      { habitoId: 'h1', fecha: '2026-12-07', estado: 'HECHO' },
      { habitoId: 'h1', fecha: '2026-12-09', estado: 'NO_HECHO' },
    ]);
    render(
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <PantallaProgreso userId="u" hoy="2026-12-13" />
      </QueryClientProvider>,
    );
    const tarjeta = within(await screen.findByRole('listitem', { name: 'Ir al gimnasio' }));
    expect(tarjeta.getByText('8 %')).toBeInTheDocument();
    expect(tarjeta.getByText('No falles dos veces seguidas')).toBeInTheDocument();
    expect(tarjeta.getAllByText('hecho')).toHaveLength(1);
  });
});
