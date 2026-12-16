import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Meta } from '../domain/meta.ts';
import { PantallaMetas } from './PantallaMetas.tsx';
import { PantallaRevision } from './PantallaRevision.tsx';
import { TarjetaPrioridades } from './TarjetaPrioridades.tsx';

const infraestructura = vi.hoisted(() => ({
  leerMetas: vi.fn(),
  crearMeta: vi.fn(),
  archivarMeta: vi.fn(),
  cerrarMetas: vi.fn(),
  leerRevision: vi.fn(),
  guardarRevision: vi.fn(),
}));
vi.mock('../infrastructure/metas.ts', () => infraestructura);

const CHECK_INS = [
  { habitoId: 'gym', fecha: '2026-12-14', estado: 'HECHO' },
  { habitoId: 'gym', fecha: '2026-12-16', estado: 'HECHO' },
  { habitoId: 'gym', fecha: '2026-12-17', estado: 'HECHO' },
];
vi.mock('@/features/check-in', () => ({ useCheckInsDeRango: () => ({ data: CHECK_INS, isSuccess: true }) }));
vi.mock('@/features/areas', () => ({ useAreas: () => ({ data: [{ id: '00000000-0000-4000-8000-000000000001', nombre: 'Salud' }] }) }));
vi.mock('@/features/habitos', () => ({
  useHabitos: () => ({ data: [{ id: 'gym', areaId: '00000000-0000-4000-8000-000000000001', accion: 'Gimnasio', dias: [1, 3, 5], creadoEn: '2026-12-01' }] }),
}));

const meta = (cambios: Partial<Meta> & Pick<Meta, 'id' | 'resultado' | 'horizonte'>): Meta => ({
  areaId: '00000000-0000-4000-8000-000000000001',
  inicio: '2026-12-14',
  fin: '2026-12-20',
  padreId: null,
  medicion: { tipo: 'PROMEDIO_DE_HIJAS' },
  cerradoEn: null,
  avanceFinal: null,
  archivadoEn: null,
  ...cambios,
});

function montar(elemento: React.ReactNode) {
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{elemento}</QueryClientProvider>);
  return userEvent.setup();
}

describe('PantallaMetas (HU-71, 72)', () => {
  beforeEach(() => {
    infraestructura.leerMetas.mockResolvedValue([
      meta({ id: '00000000-0000-4000-8000-0000000000a1', resultado: '+5 kg en press de banca', horizonte: 'MENSUAL', inicio: '2026-12-01', fin: '2026-12-31' }),
      meta({ id: 'semanal', resultado: '4 sesiones de gimnasio', horizonte: 'SEMANAL', padreId: '00000000-0000-4000-8000-0000000000a1', medicion: { tipo: 'CONTEO_CHECK_INS', habitoId: 'gym', meta: 4 } }),
      meta({ id: 'vieja', resultado: 'Semana pasada', horizonte: 'SEMANAL', inicio: '2026-12-07', fin: '2026-12-13', medicion: { tipo: 'CONTEO_CHECK_INS', habitoId: 'gym', meta: 4 } }),
    ]);
    infraestructura.cerrarMetas.mockResolvedValue(undefined);
    infraestructura.crearMeta.mockResolvedValue(undefined);
  });
  afterEach(() => vi.clearAllMocks());

  it('HU-72: 3 de 4 check-ins da 75 % sin marcar nada; la mensual promedia y muestra su hija debajo', async () => {
    const usuario = montar(<PantallaMetas userId="u" hoy="2026-12-17" />);
    const mensual = await screen.findByRole('listitem', { name: '+5 kg en press de banca' });
    expect(within(mensual).getAllByText('75 %')).toHaveLength(2);
    expect(within(mensual).getByText('Semanal: 4 sesiones de gimnasio')).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Semanal' }));
    expect(within(screen.getByRole('listitem', { name: '4 sesiones de gimnasio' })).getByText('75 %')).toBeInTheDocument();
  });

  it('HU-72: la meta cuyo periodo terminó se cierra con su % final', async () => {
    montar(<PantallaMetas userId="u" hoy="2026-12-17" />);
    await screen.findByRole('listitem', { name: '+5 kg en press de banca' });
    await vi.waitFor(() => expect(infraestructura.cerrarMetas).toHaveBeenCalledWith([{ id: 'vieja', avanceFinal: 0 }]));
  });

  it('HU-71: sin medición pide cómo se mide; con medición se guarda enlazada a la mensual', async () => {
    const usuario = montar(<PantallaMetas userId="u" hoy="2026-12-17" />);
    await usuario.click(await screen.findByRole('button', { name: 'Nueva meta' }));
    await usuario.type(screen.getByLabelText('Meta'), 'Ser constante');
    await usuario.click(screen.getByRole('button', { name: 'Crear meta' }));
    expect(screen.getByRole('alert')).toHaveTextContent('¿Cómo se mide?');
    await usuario.selectOptions(screen.getByLabelText('Sirve a (meta de nivel mayor)'), '00000000-0000-4000-8000-0000000000a1');
    await usuario.click(screen.getByRole('button', { name: 'Contar un hábito' }));
    await usuario.selectOptions(screen.getByLabelText('Hábito'), 'gym');
    await usuario.type(screen.getByLabelText('Veces'), '4');
    await usuario.click(screen.getByRole('button', { name: 'Crear meta' }));
    expect(infraestructura.crearMeta).toHaveBeenCalledWith(
      expect.objectContaining({ resultado: 'Ser constante', horizonte: 'SEMANAL', padreId: '00000000-0000-4000-8000-0000000000a1', medicion: { tipo: 'CONTEO_CHECK_INS', habitoId: 'gym', meta: 4 } }),
      '2026-12-17',
    );
  });
});

describe('Revisión semanal (HU-40)', () => {
  beforeEach(() => {
    infraestructura.leerRevision.mockResolvedValue(null);
    infraestructura.guardarRevision.mockResolvedValue(undefined);
  });
  afterEach(() => vi.clearAllMocks());

  it('el domingo muestra la semana por área, guarda las respuestas y avisa a la app al cerrar', async () => {
    const alGuardar = vi.fn();
    const usuario = montar(<PantallaRevision userId="u" hoy="2026-12-20" alGuardar={alGuardar} />);
    expect(await screen.findByText('Semana del 2026-12-14 al 2026-12-20')).toBeInTheDocument();
    expect(screen.getByText('3 de 3 días')).toBeInTheDocument();
    await usuario.type(await screen.findByLabelText('¿Qué funcionó?'), 'Entrenar temprano');
    await usuario.type(screen.getByLabelText('Prioridad 1 de la semana que viene'), 'Dormir 7 h');
    await usuario.type(screen.getByLabelText('Prioridad 3 de la semana que viene'), 'Cerrar R1');
    await usuario.click(screen.getByRole('button', { name: 'Cerrar la revisión' }));
    expect(infraestructura.guardarRevision).toHaveBeenCalledWith('2026-12-14', { funciono: 'Entrenar temprano', noFunciono: '', prioridades: ['Dormir 7 h', 'Cerrar R1'] });
    expect(await screen.findByText(/Revisión guardada/)).toBeInTheDocument();
    expect(alGuardar).toHaveBeenCalled();
  });

  it('el lunes siguiente las prioridades aparecen arriba en Hoy', async () => {
    infraestructura.leerRevision.mockResolvedValue({ semana: '2026-12-14', funciono: '', noFunciono: '', prioridades: ['Dormir 7 h', 'Cerrar R1'] });
    montar(<TarjetaPrioridades userId="u" hoy="2026-12-21" />);
    expect(await screen.findByText('Dormir 7 h')).toBeInTheDocument();
    expect(infraestructura.leerRevision).toHaveBeenCalledWith('2026-12-14');
  });
});
