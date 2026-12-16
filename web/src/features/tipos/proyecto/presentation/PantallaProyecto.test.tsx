import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Proyecto } from '../domain/proyecto.ts';
import { PantallaProyecto } from './PantallaProyecto.tsx';

const infraestructura = vi.hoisted(() => ({
  leerProyectos: vi.fn(),
  leerOkr: vi.fn(),
  leerIndicadores: vi.fn(),
  leerProblemas: vi.fn(),
  crearOkr: vi.fn(),
  crearProyecto: vi.fn(),
  cambiarEstadoDeProyecto: vi.fn(),
  guardarMedicionDeResultado: vi.fn(),
  crearIndicador: vi.fn(),
  cambiarMetaDeIndicador: vi.fn(),
  archivarIndicador: vi.fn(),
  anotarValorSemanal: vi.fn(),
  crearProblema: vi.fn(),
  guardarProblema: vi.fn(),
}));
vi.mock('../infrastructure/proyectos.ts', () => infraestructura);
vi.mock('@/features/notas', () => ({ NotasEnlazadas: () => null }));

const PROYECTO: Proyecto = {
  id: 'p1',
  areaId: 'a1',
  nombre: 'Life OS',
  estado: 'ACTIVO',
  okrId: null,
  registros: [
    { checkInId: 'c1', fecha: '2026-12-14', avance: null, aprendido: null, bloqueos: null, siguientePaso: 'Probar RLS', horasProfundas: 3, acercaMeta: 'SI', porQue: null },
    { checkInId: 'c2', fecha: '2026-12-15', avance: null, aprendido: null, bloqueos: 'Docker no arranca', siguientePaso: null, horasProfundas: 3.5, acercaMeta: 'SI', porQue: null },
  ],
};

function montar() {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <PantallaProyecto userId="u" proyectoId="p1" hoy="2026-12-16" alVolver={vi.fn()} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

describe('PantallaProyecto (HU-62, 63, 64)', () => {
  beforeEach(() => {
    infraestructura.leerProyectos.mockResolvedValue([PROYECTO]);
    infraestructura.leerIndicadores.mockResolvedValue([{ id: 'i1', proyectoId: 'p1', nombre: 'Horas profundas', fuente: 'HORAS_PROFUNDAS', meta: 8, direccion: 'MAS', manuales: new Map() }]);
    infraestructura.leerProblemas.mockResolvedValue([]);
    infraestructura.crearOkr.mockResolvedValue('okr');
  });
  afterEach(() => vi.clearAllMocks());

  it('arriba muestra el último siguiente paso y los bloqueos abiertos (HU-62)', async () => {
    montar();
    expect(await screen.findByText('Probar RLS')).toBeInTheDocument();
    expect(screen.getByText('Docker no arranca')).toBeInTheDocument();
  });

  it('el Scorecard muestra la semana pasada en rojo con su valor (HU-64)', async () => {
    montar();
    expect(await screen.findByLabelText('Semana del 2026-12-14: 6,5, en rojo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pasar a la lista de problemas' })).toBeInTheDocument();
  });

  it('el OKR pide de 2 a 4 resultados clave (HU-63)', async () => {
    const usuario = montar();
    await usuario.click(await screen.findByRole('button', { name: 'Definir el OKR de este trimestre' }));
    await usuario.type(screen.getByLabelText('Objetivo (qué quieres lograr)'), 'Life OS diario');
    await usuario.click(screen.getByRole('button', { name: 'Quitar resultado clave 2' }));
    await usuario.type(screen.getByLabelText('Resultado clave 1'), 'Días de uso');
    await usuario.type(screen.getByLabelText('Hasta'), '60');
    await usuario.click(screen.getByRole('button', { name: 'Guardar OKR' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Usa de 2 a 4 resultados clave');
    expect(infraestructura.crearOkr).not.toHaveBeenCalled();
  });
});
