import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CheckInGuardado, CheckInPorGuardar } from '../infrastructure/checkIns.ts';
import { MarcarHecho } from './MarcarHecho.tsx';
import { PantallaCheckIn, type HabitoDelCheckIn } from './PantallaCheckIn.tsx';

const infraestructura = vi.hoisted(() => ({ leerCheckInsDeFecha: vi.fn(), guardarCheckIn: vi.fn() }));
vi.mock('../infrastructure/checkIns.ts', () => infraestructura);

const FECHA = '2026-12-15';
const GIMNASIO: HabitoDelCheckIn = {
  id: 'h1',
  frase: 'Si salgo de clase, entonces voy al gimnasio',
  tipo: 'FUERZA',
  nivelPorDefecto: 'ESTANDAR',
  config: {},
};
const alTerminar = vi.fn();

const envolver = (hijo: React.ReactNode) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{hijo}</QueryClientProvider>
);

const renderizar = (habito: HabitoDelCheckIn = GIMNASIO, existente: CheckInGuardado | null = null) => {
  const usuario = userEvent.setup();
  render(
    envolver(
      <PantallaCheckIn userId="u" habito={habito} fecha={FECHA} existente={existente} alTerminar={alTerminar} alCancelar={vi.fn()} />,
    ),
  );
  return usuario;
};

const guardado = (): CheckInPorGuardar | undefined => infraestructura.guardarCheckIn.mock.calls[0]?.[0];

describe('PantallaCheckIn (HU-08, spec 004)', () => {
  beforeEach(() => {
    infraestructura.guardarCheckIn.mockImplementation((porGuardar: CheckInPorGuardar) =>
      Promise.resolve({ ...porGuardar.registro, id: porGuardar.id ?? 'nuevo', habitoId: porGuardar.habitoId, fecha: porGuardar.fecha }),
    );
  });
  afterEach(() => vi.clearAllMocks());

  it('se abre en el nivel por defecto del hábito (criterio 2)', () => {
    renderizar();
    expect(screen.getByRole('radio', { name: 'Estándar' })).toBeChecked();
    expect(screen.getByRole('group', { name: 'Energía' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Esfuerzo' })).not.toBeInTheDocument();
  });

  it('cambia entre Rápido, Estándar y Profundo mostrando lo de cada nivel (criterio 1)', async () => {
    const usuario = renderizar();
    await usuario.click(screen.getByRole('radio', { name: 'Rápido' }));
    expect(screen.queryByRole('group', { name: 'Energía' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Nota (opcional)')).toBeInTheDocument();

    await usuario.click(screen.getByRole('radio', { name: 'Profundo' }));
    expect(screen.getByRole('group', { name: 'Esfuerzo' })).toBeInTheDocument();
    expect(screen.getByLabelText('¿Por qué crees que salió así?')).toBeInTheDocument();
    expect(screen.getByLabelText('¿Qué ajustas la próxima vez?')).toBeInTheDocument();
  });

  it('usa la pregunta del tipo', () => {
    renderizar();
    expect(screen.getByLabelText('¿Cómo te fue y qué aprendiste?')).toBeInTheDocument();
  });

  it('Personalizado: captura cada métrica según su forma y guarda los datos validados (HU-15)', async () => {
    const meditacion = '0b6c9a3e-6d1f-4b8e-9c2a-1f5e7d3a9b10';
    const animo = '7f2e4c1a-3b5d-4e6f-8a9b-0c1d2e3f4a5b';
    const metrica = { unidad: '', meta: null, periodo: 'SEMANAL', direccion: 'MAS', rango: null, opciones: [], principal: false } as const;
    const usuario = renderizar({
      id: 'h2',
      frase: 'Meditar',
      tipo: 'PERSONALIZADO',
      nivelPorDefecto: 'ESTANDAR',
      config: {
        metricas: [
          { ...metrica, id: meditacion, nombre: 'Meditación', forma: 'DURACION', unidad: 'min', principal: true },
          { ...metrica, id: animo, nombre: 'Ánimo', forma: 'LISTA', opciones: ['Bien', 'Regular'] },
        ],
      },
    });
    await usuario.click(screen.getByRole('button', { name: 'Hecho' }));
    await usuario.type(screen.getByLabelText('Meditación (min)'), '-3');
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(screen.getByText('Meditación: no puede ser negativo')).toBeInTheDocument();
    expect(infraestructura.guardarCheckIn).not.toHaveBeenCalled();

    await usuario.clear(screen.getByLabelText('Meditación (min)'));
    await usuario.type(screen.getByLabelText('Meditación (min)'), '15');
    await usuario.click(screen.getByRole('button', { name: 'Bien' }));
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }));
    await waitFor(() => expect(alTerminar).toHaveBeenCalled());
    expect(guardado()?.datos).toEqual({ valores: { [meditacion]: 15, [animo]: 'Bien' } });
  });

  it('muestra el contenido propio del tipo (Fuerza: empezar sesión)', () => {
    render(
      envolver(
        <PantallaCheckIn
          userId="u"
          habito={GIMNASIO}
          fecha={FECHA}
          existente={null}
          alTerminar={alTerminar}
          alCancelar={vi.fn()}
          contenidoDelTipo={<a href="/fuerza">Empezar sesión</a>}
        />,
      ),
    );
    expect(screen.getByRole('link', { name: 'Empezar sesión' })).toBeInTheDocument();
  });

  it('no guarda sin estado y lo dice junto al campo', async () => {
    const usuario = renderizar();
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(screen.getByText('Elige cómo te fue')).toBeInTheDocument();
    expect(infraestructura.guardarCheckIn).not.toHaveBeenCalled();
  });

  it('"No lo hice" pide un motivo antes de guardar (HU-46)', async () => {
    const usuario = renderizar();
    await usuario.click(screen.getByRole('button', { name: 'No lo hice' }));
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(screen.getByText('Elige un motivo')).toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: 'Tiempo' }));
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }));
    await waitFor(() => expect(alTerminar).toHaveBeenCalled());
    expect(guardado()?.registro).toMatchObject({ estado: 'NO_HECHO', motivoNoHecho: 'TIEMPO' });
  });

  it('energía baja y "Molestia" traen sus preguntas; se guarda lo del nivel elegido', async () => {
    const usuario = renderizar();
    await usuario.click(screen.getByRole('button', { name: 'Hecho' }));
    await usuario.click(screen.getByRole('button', { name: 'Energía 2' }));
    await usuario.click(screen.getByRole('button', { name: 'Molestia' }));
    await usuario.type(screen.getByLabelText('¿Cómo dormiste?'), '5 horas');
    await usuario.type(screen.getByLabelText('¿Dónde te molesta y desde cuándo?'), 'Rodilla');
    await usuario.type(screen.getByLabelText('¿Cómo te fue y qué aprendiste?'), 'Bajé el peso y salió bien');
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(alTerminar).toHaveBeenCalled());
    expect(guardado()).toEqual({
      id: null,
      habitoId: 'h1',
      fecha: FECHA,
      registro: {
        nivel: 'ESTANDAR',
        estado: 'HECHO',
        motivoNoHecho: null,
        energia: 2,
        esfuerzo: null,
        contexto: ['MOLESTIA'],
        reflexion: {
          nota: '',
          comoFue: 'Bajé el peso y salió bien',
          porQue: '',
          ajuste: '',
          condicionales: { SUENO: '5 horas', MOLESTIA: 'Rodilla' },
        },
      },
    });
  });

  it('si ya hay registro hoy, lo abre para editarlo y guarda sobre el mismo', async () => {
    const existente: CheckInGuardado = {
      id: 'ci-1',
      habitoId: 'h1',
      fecha: FECHA,
      nivel: 'RAPIDO',
      estado: 'PARCIAL',
      motivoNoHecho: null,
      energia: null,
      esfuerzo: null,
      contexto: [],
      reflexion: { nota: 'Solo tren superior', comoFue: '', porQue: '', ajuste: '', condicionales: {} },
      datos: {},
    };
    const usuario = renderizar(GIMNASIO, existente);
    expect(screen.getByRole('radio', { name: 'Rápido' })).toBeChecked();
    expect(screen.getByRole('button', { name: 'Parcial' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('Nota (opcional)')).toHaveValue('Solo tren superior');

    await usuario.click(screen.getByRole('button', { name: 'Hecho' }));
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }));
    await waitFor(() => expect(alTerminar).toHaveBeenCalled());
    expect(guardado()).toMatchObject({ id: 'ci-1', registro: { estado: 'HECHO' } });
  });

  it('si guardar falla, avisa y no sale de la pantalla', async () => {
    infraestructura.guardarCheckIn.mockRejectedValue(new Error('sin red'));
    const usuario = renderizar();
    await usuario.click(screen.getByRole('button', { name: 'Hecho' }));
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos guardar');
    expect(alTerminar).not.toHaveBeenCalled();
  });
});

describe('MarcarHecho (RNF-01: un toque)', () => {
  beforeEach(() => {
    infraestructura.guardarCheckIn.mockImplementation((porGuardar: CheckInPorGuardar) =>
      Promise.resolve({ ...porGuardar.registro, id: 'nuevo', habitoId: porGuardar.habitoId, fecha: porGuardar.fecha }),
    );
  });
  afterEach(() => vi.clearAllMocks());

  it('un toque guarda "Hecho" en nivel Rápido', async () => {
    const usuario = userEvent.setup();
    render(envolver(<MarcarHecho userId="u" habitoId="h1" frase={GIMNASIO.frase} fecha={FECHA} checkIn={null} />));
    await usuario.click(screen.getByRole('button', { name: `Marcar hecho: ${GIMNASIO.frase}` }));
    await waitFor(() => expect(infraestructura.guardarCheckIn).toHaveBeenCalledTimes(1));
    expect(guardado()).toMatchObject({ id: null, habitoId: 'h1', fecha: FECHA, registro: { nivel: 'RAPIDO', estado: 'HECHO' } });
  });

  it('con registro hoy muestra su estado en vez del botón', () => {
    render(
      envolver(
        <MarcarHecho
          userId="u"
          habitoId="h1"
          frase={GIMNASIO.frase}
          fecha={FECHA}
          checkIn={{
            id: 'ci-1',
            habitoId: 'h1',
            fecha: FECHA,
            nivel: 'RAPIDO',
            estado: 'NO_HECHO',
            motivoNoHecho: 'CLIMA',
            energia: null,
            esfuerzo: null,
            datos: {},
            contexto: [],
            reflexion: { nota: '', comoFue: '', porQue: '', ajuste: '', condicionales: {} },
          }}
        />,
      ),
    );
    expect(screen.getByText('No lo hice')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
