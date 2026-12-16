import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSesionDeFuerza } from '../application/useFuerza.ts';
import type { SesionPorGuardar } from '../domain/sesion.ts';
import { PantallaSesion } from './PantallaSesion.tsx';

const infraestructura = vi.hoisted(() => ({
  leerRutinas: vi.fn(),
  leerEjercicios: vi.fn(),
  leerContextoDeRutina: vi.fn(),
  guardarSesion: vi.fn(),
  crearEjercicio: vi.fn(),
  guardarRutina: vi.fn(),
}));
vi.mock('../infrastructure/fuerza.ts', () => infraestructura);

const SENTADILLA = { id: 'e1', nombre: 'Sentadilla', grupoMuscular: 'PIERNA', repsMin: 6, repsMax: 12, incrementoKg: 2.5, descansoSegundos: 150 };
const PRENSA = { ...SENTADILLA, id: 'e2', nombre: 'Prensa' };
const alTerminar = vi.fn();
let reloj = 1_000_000;

const renderizar = () => {
  const usuario = userEvent.setup();
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <PantallaSesion
          userId="u"
          habitoId="h1"
          frase="Voy al gimnasio"
          fecha="2026-12-15"
          enlaceRutinas="/fuerza/rutinas"
          alTerminar={alTerminar}
          alCancelar={vi.fn()}
          ahora={() => reloj}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return usuario;
};

describe('PantallaSesion (spec 005)', () => {
  beforeEach(() => {
    reloj = 1_000_000;
    useSesionDeFuerza.setState({ sesion: null });
    infraestructura.leerRutinas.mockResolvedValue([{ id: 'r1', nombre: 'Pierna', ejercicios: ['e1', 'e2'] }]);
    infraestructura.leerEjercicios.mockResolvedValue([SENTADILLA, PRENSA]);
    infraestructura.leerContextoDeRutina.mockResolvedValue({
      anteriores: { e1: { fecha: '2026-12-11', series: [{ pesoKg: 60, repeticiones: 8, rir: 3 }] } },
      planes: { e1: { id: 'p1', pesoKg: 62.5, repeticiones: 8 } },
      checkInDeHoy: null,
    });
    infraestructura.guardarSesion.mockResolvedValue('ci-1');
  });
  afterEach(() => vi.clearAllMocks());

  it('muestra la rutina en orden con Anterior, Plan de hoy y la línea base (criterios 1, 3 y 5)', async () => {
    const usuario = renderizar();
    await usuario.click(await screen.findByRole('button', { name: 'Pierna' }));
    const tarjetas = await screen.findAllByRole('article');
    expect(tarjetas.map((tarjeta) => tarjeta.getAttribute('aria-label'))).toEqual(['Sentadilla', 'Prensa']);
    const sentadilla = within(tarjetas[0] as HTMLElement);
    expect(sentadilla.getByText('60 kg × 8, RIR 3')).toBeInTheDocument();
    expect(sentadilla.getByText('62,5 kg × 8')).toBeInTheDocument();
    expect(sentadilla.getByText('Sugerencia de la app: sube a 62,5 kg')).toBeInTheDocument();
    expect(within(tarjetas[1] as HTMLElement).getByText('Esta sesión es tu línea base.')).toBeInTheDocument();
  });

  it('una serie precargada se guarda en un toque, inicia el descanso y se compara con el plan (criterios 6, 10, 16)', async () => {
    const usuario = renderizar();
    await usuario.click(await screen.findByRole('button', { name: 'Pierna' }));
    const sentadilla = within(await screen.findByRole('article', { name: 'Sentadilla' }));
    await usuario.click(sentadilla.getByRole('button', { name: 'Guardar serie' }));
    expect(screen.getByRole('timer', { name: 'Descanso' })).toHaveTextContent('2:30');
    expect(sentadilla.getByText('+0 reps')).toBeInTheDocument();
    expect(sentadilla.getByText('100 % de las series cumplen el plan')).toBeInTheDocument();
    expect(useSesionDeFuerza.getState().sesion?.series.e1).toHaveLength(1);
  });

  it('no guarda una serie con peso negativo (criterio 8)', async () => {
    const usuario = renderizar();
    await usuario.click(await screen.findByRole('button', { name: 'Pierna' }));
    const prensa = within(await screen.findByRole('article', { name: 'Prensa' }));
    await usuario.type(prensa.getByLabelText('Peso (kg)'), '-10');
    await usuario.type(prensa.getByLabelText('Reps'), '8');
    await usuario.click(prensa.getByRole('button', { name: 'Guardar serie' }));
    expect(prensa.getByRole('alert')).toHaveTextContent('El peso no puede ser negativo');
    expect(useSesionDeFuerza.getState().sesion?.series.e2).toBeUndefined();
  });

  it('el resumen propone el próximo plan y solo lo guarda si se confirma (criterios 11, 12, 13)', async () => {
    const usuario = renderizar();
    await usuario.click(await screen.findByRole('button', { name: 'Pierna' }));
    const sentadilla = within(await screen.findByRole('article', { name: 'Sentadilla' }));
    await usuario.click(sentadilla.getByRole('button', { name: 'Guardar serie' }));
    reloj += 40 * 60_000;
    await usuario.click(screen.getByRole('button', { name: 'Terminar sesión' }));

    const resumen = within(screen.getByRole('article', { name: 'Resumen de Sentadilla' }));
    expect(resumen.getByText('Suma una repetición: 62,5 kg × 9')).toBeInTheDocument();
    await usuario.click(resumen.getByRole('button', { name: 'Confirmar' }));
    await usuario.click(screen.getByRole('button', { name: 'Energía 4' }));
    await usuario.type(screen.getByLabelText('Nota de la sesión (una línea)'), 'Rodilla bien');
    await usuario.click(screen.getByRole('button', { name: 'Guardar sesión' }));

    await waitFor(() => expect(alTerminar).toHaveBeenCalled());
    const enviada = infraestructura.guardarSesion.mock.calls[0]?.[0] as SesionPorGuardar;
    expect(enviada).toMatchObject({
      habitoId: 'h1',
      energia: 4,
      reflexion: { nota: 'Rodilla bien' },
      datos: { rutinaId: 'r1', duracionMinutos: 40 },
      planesUsados: ['p1'],
      planesNuevos: [{ ejercicioId: 'e1', pesoKg: 62.5, repeticiones: 9, origen: 'PROPUESTA_CONFIRMADA' }],
    });
    expect(useSesionDeFuerza.getState().sesion).toBeNull();
  });

  it('si no se puede guardar, la sesión sigue en el teléfono', async () => {
    infraestructura.guardarSesion.mockRejectedValue(new Error('sin red'));
    const usuario = renderizar();
    await usuario.click(await screen.findByRole('button', { name: 'Pierna' }));
    const sentadilla = within(await screen.findByRole('article', { name: 'Sentadilla' }));
    await usuario.click(sentadilla.getByRole('button', { name: 'Guardar serie' }));
    await usuario.click(screen.getByRole('button', { name: 'Terminar sesión' }));
    await usuario.click(screen.getByRole('button', { name: 'Guardar sesión' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('sigue en este teléfono');
    expect(useSesionDeFuerza.getState().sesion).not.toBeNull();
  });
});
