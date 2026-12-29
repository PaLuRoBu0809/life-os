/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import 'react-native-reanimated';

import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { elegirAreas } from '@/features/ajustes';
import {
  cerrarAsistente,
  guardarCiclo,
  guardarRutina,
} from '@/features/gimnasio/application/acciones';
import { crearBloque, leerBloquesDelDia } from '@/features/hoy';
import { usarBase } from '@/shared/datos';

// Lunes 28 de madrugada: no sale Organiza tu día.
let mockAhora = new Date(2026, 11, 28, 2);
jest.mock('@/shared/fechas/usar-ahora', () => ({
  useAhora: () => mockAhora,
  ahoraMismo: () => mockAhora,
}));

async function abrirApp(initialUrl = '/') {
  await renderRouter('./app', { initialUrl });
  jest.useRealTimers();
}
const boton = (name: string | RegExp) => screen.findByRole('button', { name });
const tocar = async (name: string | RegExp) => fireEvent.press(await boton(name));
const radio = (name: string | RegExp) => screen.findByRole('radio', { name });
const elegir = async (name: string | RegExp) => fireEvent.press(await radio(name));
const titulo = (name: string) => screen.findByRole('header', { name });
const dias = () =>
  usarBase().base.getAll(
    `select ciclo_dia.fecha, rutina.nombre as rutina, estado, orden, recupera from ciclo_dia
      left join rutina on rutina.id = rutina_id order by fecha`,
  );

let torso = '';

// Un solo recorrido. Ciclo: Torso, Pierna, Descanso, Descanso; el lunes 28 toca Torso.
describe('faltar a un entreno', () => {
  it('al organizar el día pregunta y sugiere correr, porque venía otro entreno (HU-GYM-17)', async () => {
    await abrirApp();
    await tocar('Explorar primero');
    await titulo('Hoy');
    await elegirAreas(['gimnasio']);
    torso = await guardarRutina({ nombre: 'Torso', ejercicios: [] });
    const pierna = await guardarRutina({ nombre: 'Pierna', ejercicios: [] });
    await guardarCiclo({ pasos: [torso, pierna, null, null], empiezaEn: 1 });
    await cerrarAsistente();

    mockAhora = new Date(2026, 11, 29, 7);
    await abrirApp();
    await tocar('Saltar');
    expect(await titulo('Ayer no hiciste Torso')).toBeTruthy();
    expect(
      await radio(/^Hacerla hoy y correr todo un día\. Sugerida · Mar Torso · Mié Pierna/),
    ).toBeChecked();
    expect(
      await radio(/^Hacerla hoy en lugar de un descanso\. Mar Torso · Mié Pierna · Jue Descanso/),
    ).toBeTruthy();
    expect(await radio(/^Saltarla y seguir con el ciclo\. Mar Pierna · Mié Descanso/)).toBeTruthy();
    expect(screen.getByText(/después venía otro entreno/)).toBeTruthy();
    await tocar('Confirmar y organizar el día');
    await waitFor(async () =>
      expect(await dias()).toEqual([
        { fecha: '2026-12-28', rutina: 'Torso', estado: 'faltado', orden: 1, recupera: null },
        { fecha: '2026-12-29', rutina: 'Torso', estado: 'previsto', orden: 1, recupera: null },
      ]),
    );
  });

  it('con energía baja sugiere saltarla, y cerrar la hoja no decide nada', async () => {
    mockAhora = new Date(2026, 11, 30, 7);
    await abrirApp();
    await elegir(/^Baja/);
    await tocar('Siguiente: tu plan');
    expect(await radio(/^Saltarla/)).toBeChecked();
    await tocar('Cerrar');
    expect(await screen.findByText('Ayer no hiciste Torso')).toBeTruthy();
    expect(await dias()).toHaveLength(2);
    await tocar('Decidir');
    await tocar('Confirmar');
    await waitFor(async () =>
      expect((await dias()).at(-1)).toMatchObject({ fecha: '2026-12-29', estado: 'saltado' }),
    );
  });

  it('dos faltas seguidas avisan en Hoy, sin reproche (HU-GYM-18)', async () => {
    mockAhora = new Date(2026, 11, 30, 2);
    await abrirApp();
    expect(await screen.findByText('No falles dos veces seguidas')).toBeTruthy();
  });

  it('quitar el entreno de hoy pregunta cómo sigue; recuperarlo usa el próximo descanso (HU-HOY-10)', async () => {
    const tramo = { inicio: 18 * 60, fin: 19 * 60 };
    const { id } = await usarBase().base.get<{ id: string }>(
      "select id from rutina where nombre = 'Pierna'",
    );
    await crearBloque({
      fecha: '2026-12-30',
      area: 'gimnasio',
      titulo: 'Pierna',
      tramo,
      objeto: { tipo: 'rutina', id },
    });
    await abrirApp('/organiza');
    await tocar('Saltar');
    await tocar(/, Pierna, .*Ajustar$/);
    await tocar('Pasar a otro día o quitar');
    await tocar('Quitarlo de hoy');
    expect(await titulo('Hoy no harás Pierna')).toBeTruthy();
    await waitFor(async () => expect(await leerBloquesDelDia('2026-12-30')).toHaveLength(1));
    // Ese día se llegó con energía baja: se sugiere saltarla, pero decide la persona.
    expect(await radio(/^Saltarla/)).toBeChecked();
    await elegir(/^Hacerla mañana en lugar de un descanso/);
    await tocar('Quitar de hoy');
    await waitFor(async () =>
      expect((await dias()).slice(-2)).toEqual([
        { fecha: '2026-12-30', rutina: 'Pierna', estado: 'faltado', orden: 2, recupera: null },
        {
          fecha: '2026-12-31',
          rutina: 'Pierna',
          estado: 'previsto',
          orden: 3,
          recupera: '2026-12-30',
        },
      ]),
    );
    await waitFor(async () => expect(await leerBloquesDelDia('2026-12-30')).toEqual([]));
  });
});
