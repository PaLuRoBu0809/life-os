import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Habito } from '../domain/habito.ts';
import { AsistenteHabito } from './AsistenteHabito.tsx';

const USUARIO = 'usuario-a';
const SALUD = { id: 'area-salud', nombre: 'Salud', icono: 'SALUD', color: 'VERDE' } as const;

const infraestructuraHabitos = vi.hoisted(() => ({
  leerHabitosActivos: vi.fn(),
  crearHabito: vi.fn(),
  leerObjetivosAbiertos: vi.fn(),
}));
const infraestructuraAreas = vi.hoisted(() => ({ leerAreas: vi.fn(), crearArea: vi.fn() }));
vi.mock('../infrastructure/habitos.ts', () => infraestructuraHabitos);
vi.mock('@/features/areas/infrastructure/areas.ts', () => infraestructuraAreas);

const alTerminar = vi.fn();
const alCancelar = vi.fn();

const renderizar = () => {
  const usuario = userEvent.setup();
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <AsistenteHabito userId={USUARIO} alTerminar={alTerminar} alCancelar={alCancelar} />
    </QueryClientProvider>,
  );
  return usuario;
};

const siguiente = (usuario: ReturnType<typeof userEvent.setup>) => usuario.click(screen.getByRole('button', { name: 'Siguiente' }));

describe('AsistenteHabito (spec 003)', () => {
  beforeEach(() => {
    infraestructuraAreas.leerAreas.mockResolvedValue([SALUD]);
    infraestructuraHabitos.leerObjetivosAbiertos.mockResolvedValue([]);
    infraestructuraHabitos.crearHabito.mockImplementation((nuevo: Omit<Habito, 'id'>) => Promise.resolve({ ...nuevo, id: 'h1' }));
  });
  afterEach(() => vi.clearAllMocks());

  it('los tipos de releases abiertos se eligen y muestran qué registran y calculan; los demás dicen "Pronto" (criterios 3 y 4)', async () => {
    const usuario = renderizar();
    expect(screen.getByRole('radio', { name: /Lectura/ })).toBeEnabled();
    expect(screen.getByRole('radio', { name: /Proyecto/ })).toBeDisabled();
    expect(screen.getAllByText('Pronto')).toHaveLength(7);

    await usuario.click(screen.getByRole('radio', { name: /Fuerza/ }));
    expect(screen.getByText('Qué registras')).toBeInTheDocument();
    expect(screen.getByText('Volumen, 1RM estimado, real contra plan y récords')).toBeInTheDocument();
    expect(screen.getByText(/¿Cómo te fue y qué aprendiste\?/)).toBeInTheDocument();
  });

  it('no avanza sin tipo', async () => {
    const usuario = renderizar();
    await siguiente(usuario);
    expect(screen.getByRole('alert')).toHaveTextContent('Elige cómo quieres medirlo');
    expect(screen.getByText(/Paso 1 de 6/)).toBeInTheDocument();
  });

  it('recorre los 6 pasos, precarga 3 sesiones en Fuerza y guarda el hábito (criterios 5, 6, 8 y 9)', async () => {
    const usuario = renderizar();
    await usuario.click(screen.getByRole('radio', { name: /Fuerza/ }));
    await siguiente(usuario);

    expect(screen.getByText(/Paso 2 de 6 · Área y meta/)).toBeInTheDocument();
    await usuario.click(await screen.findByRole('radio', { name: 'Salud' }));
    await siguiente(usuario);

    // Paso 3: sin acción ni días no avanza
    await siguiente(usuario);
    expect(screen.getByRole('alert')).toHaveTextContent('Escribe qué vas a hacer');
    await usuario.type(screen.getByLabelText(/^Si…/), 'salgo de clase');
    await usuario.type(screen.getByLabelText(/entonces/), 'voy al gimnasio');
    await siguiente(usuario);
    expect(screen.getByRole('alert')).toHaveTextContent('Elige al menos un día');
    for (const dia of ['Lunes', 'Miércoles', 'Viernes']) await usuario.click(screen.getByRole('button', { name: dia }));
    expect(screen.getByText('Si salgo de clase, entonces voy al gimnasio')).toBeInTheDocument();
    await siguiente(usuario);

    // Paso 4: meta precargada del tipo
    expect(screen.getByLabelText(/Meta: sesiones por semana/)).toHaveValue(3);
    await siguiente(usuario);

    // Paso 5: reflexión
    await usuario.click(screen.getByRole('radio', { name: /^Profundo/ }));
    await siguiente(usuario);

    // Paso 6: hora y guardar
    await usuario.type(screen.getByLabelText(/¿A qué hora\?/), '18:30');
    await usuario.click(screen.getByRole('button', { name: 'Guardar hábito' }));

    await waitFor(() => expect(alTerminar).toHaveBeenCalled());
    expect(infraestructuraHabitos.crearHabito.mock.calls[0]?.[0]).toEqual({
      tipo: 'FUERZA',
      areaId: SALUD.id,
      objetivoId: null,
      disparador: 'salgo de clase',
      accion: 'voy al gimnasio',
      dias: [1, 3, 5],
      meta: { descripcion: 'Sesiones por semana', valor: 3, unidad: 'sesiones', periodo: 'SEMANAL' },
      nivelPorDefecto: 'PROFUNDO',
      hora: '18:30',
      metricas: [],
    });
  });

  it('al volver atrás conserva lo escrito (criterio 5)', async () => {
    const usuario = renderizar();
    await usuario.click(screen.getByRole('radio', { name: /Fuerza/ }));
    await siguiente(usuario);
    await usuario.click(await screen.findByRole('radio', { name: 'Salud' }));
    await siguiente(usuario);
    await usuario.type(screen.getByLabelText(/entonces/), 'voy al gimnasio');
    await usuario.click(screen.getByRole('button', { name: 'Atrás' }));
    await usuario.click(screen.getByRole('button', { name: 'Atrás' }));
    expect(screen.getByRole('radio', { name: /Fuerza/ })).toBeChecked();
    await siguiente(usuario);
    await siguiente(usuario);
    expect(screen.getByLabelText(/entonces/)).toHaveValue('voy al gimnasio');
  });

  it('sin áreas deja crear una en el paso 2 y la elige (criterio 7)', async () => {
    infraestructuraAreas.leerAreas.mockResolvedValue([]);
    infraestructuraAreas.crearArea.mockResolvedValue({ ...SALUD, id: 'area-nueva', nombre: 'Gimnasio' });
    const usuario = renderizar();
    await usuario.click(screen.getByRole('radio', { name: /Fuerza/ }));
    await siguiente(usuario);

    await usuario.type(await screen.findByLabelText('Nombre del área'), 'Gimnasio');
    await usuario.click(screen.getByRole('button', { name: 'Crear área' }));
    expect(await screen.findByRole('radio', { name: 'Gimnasio' })).toBeChecked();
  });

  it('si guardar falla, avisa y conserva el borrador', async () => {
    infraestructuraHabitos.crearHabito.mockRejectedValue(new Error('sin red'));
    const usuario = renderizar();
    await usuario.click(screen.getByRole('radio', { name: /Fuerza/ }));
    await siguiente(usuario);
    await usuario.click(await screen.findByRole('radio', { name: 'Salud' }));
    await siguiente(usuario);
    await usuario.type(screen.getByLabelText(/entonces/), 'voy al gimnasio');
    await usuario.click(screen.getByRole('button', { name: 'Lunes' }));
    for (let paso = 0; paso < 3; paso += 1) await siguiente(usuario);
    await usuario.click(screen.getByRole('button', { name: 'Guardar hábito' }));

    expect(await screen.findByText('No pudimos guardar. Inténtalo de nuevo.')).toBeInTheDocument();
    expect(alTerminar).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Guardar hábito' })).toBeEnabled();
  });
});
