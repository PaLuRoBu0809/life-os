import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { NuevoEjercicio } from '../domain/ejercicio.ts';
import { EditorDeRutina } from './EditorDeRutina.tsx';

const infraestructura = vi.hoisted(() => ({
  leerEjercicios: vi.fn(),
  crearEjercicio: vi.fn(),
  guardarRutina: vi.fn(),
  leerRutinas: vi.fn(),
  leerContextoDeRutina: vi.fn(),
  guardarSesion: vi.fn(),
}));
vi.mock('../infrastructure/fuerza.ts', () => infraestructura);

const alTerminar = vi.fn();

describe('EditorDeRutina (HU-19)', () => {
  beforeEach(() => {
    infraestructura.leerEjercicios.mockResolvedValue([{ id: '11111111-1111-4111-8111-111111111111', nombre: 'Sentadilla', grupoMuscular: 'PIERNA', repsMin: 6, repsMax: 12, incrementoKg: 2.5, descansoSegundos: 150 }]);
    infraestructura.crearEjercicio.mockImplementation((nuevo: NuevoEjercicio) => Promise.resolve({ ...nuevo, id: '22222222-2222-4222-8222-222222222222' }));
    infraestructura.guardarRutina.mockImplementation((id: string | null, rutina: { nombre: string; ejercicios: string[] }) => Promise.resolve({ id: id ?? 'r1', ...rutina }));
  });
  afterEach(() => vi.clearAllMocks());

  it('crea un ejercicio con los valores por defecto y guarda la rutina en orden (criterios 1 y 2)', async () => {
    const usuario = userEvent.setup();
    render(
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <EditorDeRutina userId="u" rutina={null} alTerminar={alTerminar} alCancelar={vi.fn()} />
      </QueryClientProvider>,
    );
    await usuario.type(screen.getByLabelText('Nombre de la rutina'), 'Pierna');
    await usuario.click(screen.getByRole('button', { name: 'Guardar rutina' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Agrega al menos un ejercicio');

    await usuario.type(screen.getByLabelText('Nombre'), 'Prensa');
    await usuario.click(screen.getByRole('button', { name: 'Crear y agregar' }));
    expect(screen.getByText('Elige el grupo muscular')).toBeInTheDocument();
    await usuario.selectOptions(screen.getByLabelText('Grupo muscular'), 'PIERNA');
    expect(screen.getByLabelText('Reps mínimas')).toHaveValue('6');
    expect(screen.getByLabelText('Descanso (s)')).toHaveValue('150');
    await usuario.click(screen.getByRole('button', { name: 'Crear y agregar' }));
    await waitFor(() => expect(infraestructura.crearEjercicio).toHaveBeenCalledWith(expect.objectContaining({ nombre: 'Prensa', repsMin: 6, repsMax: 12, incrementoKg: 2.5, descansoSegundos: 150 })));

    await usuario.click(await screen.findByRole('button', { name: 'Sentadilla' }));
    const lista = within(screen.getByRole('list', { name: 'Ejercicios de la rutina' }));
    await usuario.click(lista.getAllByRole('button', { name: 'Subir' })[1] as HTMLElement);
    await usuario.click(screen.getByRole('button', { name: 'Guardar rutina' }));
    await waitFor(() => expect(alTerminar).toHaveBeenCalled());
    expect(infraestructura.guardarRutina).toHaveBeenCalledWith(null, {
      nombre: 'Pierna',
      ejercicios: ['11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222'],
    });
  });
});
