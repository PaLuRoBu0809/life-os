import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Habilidad } from '../domain/habilidad.ts';
import { calcularRetencion } from '../domain/retencion.ts';
import { PantallaHabilidades } from './PantallaHabilidades.tsx';

const infraestructura = vi.hoisted(() => ({
  leerHabilidades: vi.fn(),
  leerRelaciones: vi.fn(),
  crearHabilidad: vi.fn(),
  actualizarHabilidad: vi.fn(),
  borrarHabilidad: vi.fn(),
  crearRelacion: vi.fn(),
  borrarRelacion: vi.fn(),
}));
vi.mock('../infrastructure/habilidades.ts', () => infraestructura);
vi.mock('./GrafoHabilidades.tsx', () => ({ default: () => <p>Grafo dibujado</p> }));

const sesion = (fecha: string, minutos: number, enRoadmap: boolean) => ({ checkInId: fecha, fecha, minutos, dificultad: null, aprendido: null, esRepaso: false, enRoadmap });

const HABILIDADES: readonly Habilidad[] = [
  { id: 'py', nombre: 'Python', nivelPercibido: 3, enRoadmap: true, sesiones: [sesion('2026-12-14', 120, true), sesion('2026-12-16', 120, true)] },
  { id: 'np', nombre: 'NumPy', nivelPercibido: 2, enRoadmap: true, sesiones: [] },
  { id: 'pt', nombre: 'PyTorch', nivelPercibido: 1, enRoadmap: true, sesiones: [] },
  { id: 'gu', nombre: 'Guitarra', nivelPercibido: 1, enRoadmap: false, sesiones: [sesion('2026-12-15', 60, false)] },
];
const RELACIONES = [
  { id: 'r1', origenId: 'py', destinoId: 'np' },
  { id: 'r2', origenId: 'np', destinoId: 'pt' },
];

function montar(retenciones?: ReadonlyMap<string, ReturnType<typeof calcularRetencion>>) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <PantallaHabilidades userId="u" hoy="2026-12-16" {...(retenciones ? { retenciones } : {})} />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

describe('PantallaHabilidades (HU-66, 67, 68)', () => {
  beforeEach(() => {
    infraestructura.leerHabilidades.mockResolvedValue(HABILIDADES);
    infraestructura.leerRelaciones.mockResolvedValue(RELACIONES);
    infraestructura.crearRelacion.mockResolvedValue(undefined);
  });
  afterEach(() => vi.clearAllMocks());

  it('HU-68: muestra el % del tiempo de la semana dentro del roadmap', async () => {
    montar();
    expect(await screen.findByText('80 % de tu tiempo dentro del roadmap')).toBeInTheDocument();
    expect(screen.getByText('240 de 300 min esta semana')).toBeInTheDocument();
  });

  it('HU-66: en el celular es una lista por niveles con el grafo como vista opcional', async () => {
    const usuario = montar();
    expect(await screen.findByRole('heading', { name: 'Nivel 1' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nivel 3' })).toBeInTheDocument();
    const niveles = screen.getAllByRole('heading', { level: 2, name: /Nivel/ }).map((titulo) => titulo.nextElementSibling?.textContent ?? '');
    expect(niveles[0]).toContain('Guitarra');
    expect(niveles[0]).toContain('Python');
    expect(niveles[1]).toContain('NumPy');
    expect(niveles[2]).toContain('PyTorch');
    await usuario.click(screen.getByRole('button', { name: 'Grafo' }));
    expect(await screen.findByText('Grafo dibujado')).toBeInTheDocument();
  });

  it('HU-66: no deja conectar una habilidad consigo misma ni repetir una conexión', async () => {
    const usuario = montar();
    await screen.findByText('Conexiones');
    await usuario.selectOptions(screen.getByLabelText('Primero'), 'py');
    await usuario.selectOptions(screen.getByLabelText('Después'), 'py');
    await usuario.click(screen.getByRole('button', { name: 'Conectar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Una habilidad no se puede conectar consigo misma');
    await usuario.selectOptions(screen.getByLabelText('Después'), 'np');
    await usuario.click(screen.getByRole('button', { name: 'Conectar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Esa conexión ya existe');
    expect(infraestructura.crearRelacion).not.toHaveBeenCalled();
    await usuario.selectOptions(screen.getByLabelText('Después'), 'pt');
    await usuario.click(screen.getByRole('button', { name: 'Conectar' }));
    expect(infraestructura.crearRelacion).toHaveBeenCalledWith('py', 'pt');
  });

  it('HU-67: cada habilidad dice su retención; sin repasos, "Sin repasos"', async () => {
    montar(new Map([['py', calcularRetencion(Array.from({ length: 10 }, (_, indice) => ({ fecha: '2026-12-10', acierto: indice < 8 })), '2026-12-16')]]));
    expect(await screen.findByText(/Retención 80 % \(10 repasos\)/)).toBeInTheDocument();
    expect(screen.getAllByText(/Sin repasos/)).toHaveLength(3);
    expect(screen.getByText('Fuera del roadmap')).toBeInTheDocument();
  });
});
