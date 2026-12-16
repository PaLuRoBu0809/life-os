import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PreguntaConRepaso } from '../domain/repaso.ts';
import { CrearPreguntas } from './CrearPreguntas.tsx';
import { PantallaRepasos } from './PantallaRepasos.tsx';
import { TarjetaRepasosDeHoy } from './TarjetaRepasosDeHoy.tsx';

const infraestructura = vi.hoisted(() => ({
  leerPreguntas: vi.fn(),
  crearPreguntas: vi.fn(),
  responderRepaso: vi.fn(),
  leerRespuestas: vi.fn(),
  borrarPregunta: vi.fn(),
}));
vi.mock('../infrastructure/repaso.ts', () => infraestructura);

const AHORA = new Date('2026-12-16T15:00:00');
const pregunta = (id: string, enunciado: string, venceEn: string): PreguntaConRepaso => ({ id, enunciado, respuesta: `Respuesta de ${enunciado}`, notaId: 'n1', habilidadId: null, venceEn, estadoFsrs: null });

function montar(elemento: React.ReactNode) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>{elemento}</MemoryRouter>
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

describe('Repasos de hoy (HU-56, 27)', () => {
  beforeEach(() => {
    infraestructura.leerPreguntas.mockResolvedValue([
      pregunta('p1', '¿Qué es broadcasting?', '2026-12-16T08:00:00'),
      pregunta('p2', '¿Qué es un tensor?', '2026-12-12T08:00:00'),
      pregunta('p3', '¿Qué es autograd?', '2026-12-20T08:00:00'),
    ]);
    infraestructura.responderRepaso.mockResolvedValue(undefined);
  });
  afterEach(() => vi.clearAllMocks());

  it('muestra primero la atrasada, la respuesta al pedirla y guarda la calificación con su próxima fecha', async () => {
    const usuario = montar(<PantallaRepasos userId="u" ahora={AHORA} />);
    expect(await screen.findByText('¿Qué es un tensor?')).toBeInTheDocument();
    expect(screen.getByText('Atrasado')).toBeInTheDocument();
    expect(screen.getByText('Te quedan 2 repasos')).toBeInTheDocument();
    expect(screen.queryByText('Respuesta de ¿Qué es un tensor?')).not.toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Mostrar respuesta' }));
    expect(screen.getByText('Respuesta de ¿Qué es un tensor?')).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Bien' }));
    expect(infraestructura.responderRepaso).toHaveBeenCalledWith('p2', 3, expect.objectContaining({ venceEn: expect.any(String) }), '2026-12-16');
  });

  it('en Hoy dice cuántos repasos tocan y cuántos están atrasados', async () => {
    montar(<TarjetaRepasosDeHoy userId="u" hoy="2026-12-16" enlace="/repasos" />);
    expect(await screen.findByText('2 repasos hoy')).toBeInTheDocument();
    expect(screen.getByText('1 atrasado')).toBeInTheDocument();
  });

  it('sin repasos pendientes lo dice en tono neutro', async () => {
    infraestructura.leerPreguntas.mockResolvedValue([pregunta('p3', '¿Qué es autograd?', '2026-12-20T08:00:00')]);
    montar(<PantallaRepasos userId="u" ahora={AHORA} />);
    expect(await screen.findByText('No tienes repasos pendientes hoy.')).toBeInTheDocument();
  });
});

describe('Crear preguntas desde una nota (HU-75)', () => {
  beforeEach(() => infraestructura.crearPreguntas.mockResolvedValue(undefined));
  afterEach(() => vi.clearAllMocks());

  it('guarda hasta 3 preguntas con su respuesta, enlazadas a la nota y a su habilidad', async () => {
    const usuario = montar(<CrearPreguntas userId="u" notaId="n1" habilidadInicial="h1" habilidades={[{ id: 'h1', nombre: 'NumPy' }]} />);
    await usuario.click(screen.getByRole('button', { name: 'Crear preguntas' }));
    await usuario.click(screen.getByRole('button', { name: 'Guardar preguntas' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Escribe la pregunta');
    await usuario.type(screen.getByLabelText('Pregunta 1'), '¿Qué es broadcasting?');
    await usuario.type(screen.getByLabelText('Respuesta 1'), 'Extender dimensiones compatibles');
    await usuario.click(screen.getByRole('button', { name: 'Agregar otra pregunta' }));
    await usuario.click(screen.getByRole('button', { name: 'Agregar otra pregunta' }));
    expect(screen.queryByRole('button', { name: 'Agregar otra pregunta' })).not.toBeInTheDocument();
    await usuario.type(screen.getByLabelText('Pregunta 2'), '¿Qué es un ndarray?');
    await usuario.type(screen.getByLabelText('Respuesta 2'), 'Un arreglo de n dimensiones');
    await usuario.type(screen.getByLabelText('Pregunta 3'), '¿Qué es dtype?');
    await usuario.type(screen.getByLabelText('Respuesta 3'), 'El tipo de los elementos');
    await usuario.click(screen.getByRole('button', { name: 'Guardar preguntas' }));
    expect(infraestructura.crearPreguntas).toHaveBeenCalledWith(
      [
        { enunciado: '¿Qué es broadcasting?', respuesta: 'Extender dimensiones compatibles' },
        { enunciado: '¿Qué es un ndarray?', respuesta: 'Un arreglo de n dimensiones' },
        { enunciado: '¿Qué es dtype?', respuesta: 'El tipo de los elementos' },
      ],
      { notaId: 'n1', habilidadId: 'h1' },
    );
    expect(await screen.findByText('Listo: 3 preguntas entran a tus repasos.')).toBeInTheDocument();
  });
});
