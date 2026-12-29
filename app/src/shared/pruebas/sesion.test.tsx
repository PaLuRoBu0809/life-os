/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
// Va primero: `expo-router/testing-library` pondría otra simulación, que olvida los valores al redibujar.
import 'react-native-reanimated';

import { fireEvent, waitFor } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import { renderRouter, screen } from 'expo-router/testing-library';

import { elegirAreas } from '@/features/ajustes';
import {
  cerrarAsistente,
  guardarCiclo,
  guardarEjercicio,
  guardarRutina,
} from '@/features/gimnasio/application/acciones';
import { comenzarDia, crearBloque, leerBloquesDelDia } from '@/features/hoy';
import { usarBase } from '@/shared/datos';

const h = (hora: number, minuto = 0) => hora * 60 + minuto;

// Lunes por la tarde.
let mockAhora = new Date(2026, 11, 28, 18);
jest.mock('@/shared/fechas/usar-ahora', () => ({
  useAhora: () => mockAhora,
  ahoraMismo: () => mockAhora,
}));
const pasar = (segundos: number) => (mockAhora = new Date(mockAhora.getTime() + segundos * 1000));

async function abrirApp(initialUrl = '/gimnasio') {
  await renderRouter('./app', { initialUrl });
  jest.useRealTimers();
}
const boton = (name: string | RegExp) => screen.findByRole('button', { name });
const tocar = async (name: string | RegExp) => fireEvent.press(await boton(name));
const elegir = async (name: string | RegExp) =>
  fireEvent.press(await screen.findByRole('radio', { name }));
const titulo = (name: string) => screen.findByRole('header', { name });
const ver = (texto: string | RegExp) => screen.findByText(texto);
const escribir = async (campo: string, texto: string) =>
  fireEvent.changeText(await screen.findByLabelText(campo), texto);
const leer = <F,>(sql: string) => usarBase().base.getAll<F>(sql);

async function anotar(peso: string, reps: string, rir: string) {
  await escribir('Peso (kg)', peso);
  await escribir('Reps', reps);
  await elegir(`RIR ${rir}`);
  await tocar('Guardar serie');
}

const ids = { banca: '', remo: '', torso: '', pierna: '' };
const EJERCICIO = {
  secundario: null,
  descanso: 120,
  vibrar: true,
  incremento: 2.5,
} as const;

// Un solo recorrido, en orden: lo guardado pasa de una prueba a la siguiente.
describe('la sesión de gimnasio', () => {
  it('Empezar crea la sesión con los ejercicios de la rutina en su orden (HU-GYM-10)', async () => {
    await abrirApp('/');
    await tocar('Explorar primero');
    await titulo('Hoy');
    await elegirAreas(['gimnasio']);
    ids.banca = await guardarEjercicio({ ...EJERCICIO, nombre: 'Press de banca', grupo: 'pecho' });
    ids.remo = await guardarEjercicio({ ...EJERCICIO, nombre: 'Remo', grupo: 'espalda' });
    const series = 3;
    ids.torso = await guardarRutina({
      nombre: 'Torso',
      ejercicios: [
        { id: ids.banca, series },
        { id: ids.remo, series },
      ],
    });
    ids.pierna = await guardarRutina({ nombre: 'Pierna', ejercicios: [] });
    await guardarCiclo({ pasos: [ids.torso, ids.pierna, null, null], empiezaEn: 1 });
    await cerrarAsistente();

    await abrirApp();
    await tocar('Empezar');
    expect(await titulo('Torso')).toBeTruthy();
    expect(await ver('0 de 2')).toBeTruthy();
    expect(await boton('Press de banca, el que sigue. Sin objetivo')).toBeTruthy();
    expect(await boton('Remo, pendiente. Sin objetivo')).toBeTruthy();
    await waitFor(async () =>
      expect(await leerBloquesDelDia('2026-12-28')).toMatchObject([
        { titulo: 'Torso', estado: 'en_curso', inicio: h(18), objetoId: ids.torso },
      ]),
    );
  });

  it('la primera vez no hay nada que precargar, y el RIR es obligatorio (HU-GYM-11 y 12)', async () => {
    await abrirApp();
    await tocar('Seguir entrenando');
    await tocar('Seguir: Press de banca');
    expect(await ver('Primera vez')).toBeTruthy();
    expect(screen.getByText('Sin objetivo')).toBeTruthy();
    await escribir('Peso (kg)', '40');
    await tocar('Más Peso (kg)');
    expect(screen.getByLabelText('Peso (kg)').props.value).toBe('42,5');
    await escribir('Reps', '8');
    expect(await boton('Guardar serie')).toBeDisabled();
    await elegir('RIR 1');
    await tocar('Guardar serie');
    // 42,5 × (1 + 9 / 30) = 55,25
    expect(await ver('1RM estimado hoy · serie 1')).toBeTruthy();
    expect(screen.getByText('55,3 kg')).toBeTruthy();
    expect(screen.getByLabelText('Descansando 0:00, objetivo 2:00')).toBeTruthy();
  });

  it('el descanso cuenta hacia arriba, vibra una vez y queda en la serie (HU-GYM-13)', async () => {
    const programadas = await Notifications.getAllScheduledNotificationsAsync();
    expect(programadas.find(({ identifier }) => identifier === 'descanso-cumplido')).toMatchObject({
      content: { body: 'Sigue la serie 2 de Press de banca' },
      trigger: { date: new Date(2026, 11, 28, 18, 2), channelId: 'descanso' },
    });
    expect(await Notifications.getPresentedNotificationsAsync()).toHaveLength(1);

    // Se cierra la app y se vuelve: el tiempo es el real.
    pasar(132);
    await abrirApp();
    await tocar('Seguir entrenando');
    await tocar('Seguir: Press de banca');
    expect(await screen.findByLabelText('Descansando 2:12, objetivo 2:00')).toBeTruthy();
    expect(screen.getByLabelText('Reps').props.value).toBe('8');
    await tocar('Guardar serie');
    await boton(/^Serie 2:/);
    await waitFor(async () =>
      expect(await leer('select descanso_seg from serie order by hecha_en')).toEqual([
        { descanso_seg: 132 },
        { descanso_seg: null },
      ]),
    );
  });

  it('una serie se corrige o se borra (HU-GYM-11, criterio 5)', async () => {
    await abrirApp();
    await tocar('Seguir entrenando');
    await tocar('Seguir: Press de banca');
    await tocar('Serie 2: 42,5 × 8 · RIR 1. Corregir');
    expect(await titulo('Serie 2 · Press de banca')).toBeTruthy();
    await fireEvent.press(screen.getAllByRole('button', { name: 'Más Reps' }).at(-1)!);
    await tocar('Guardar');
    expect(await boton('Serie 2: 42,5 × 9 · RIR 1. Corregir')).toBeTruthy();
    expect(await ver('1RM estimado hoy · serie 2')).toBeTruthy();
    await tocar(/^Serie 2:/);
    await tocar('Borrar serie');
    await waitFor(() => expect(screen.queryByRole('button', { name: /^Serie 2:/ })).toBeNull());
    await waitFor(async () =>
      expect(await leer('select descanso_seg from serie where borrado_en is null')).toEqual([
        { descanso_seg: null },
      ]),
    );
  });

  it('al terminar un ejercicio propone el próximo objetivo y pasa al siguiente (HU-GYM-14)', async () => {
    await abrirApp();
    await tocar('Seguir entrenando');
    await tocar('Seguir: Press de banca');
    await tocar('Terminar ejercicio');
    expect(await titulo('Press de banca: ¿qué intentas la próxima vez?')).toBeTruthy();
    expect(screen.getByText(/aún no tenías objetivo\. Mantén 42,5 × 8 · RIR 1/)).toBeTruthy();
    await fireEvent.press(screen.getAllByRole('button', { name: 'Más Reps' }).at(-1)!);
    await tocar('Guardar y seguir: Remo');
    expect(await titulo('Remo')).toBeTruthy();
    expect(await ver('2 de 2')).toBeTruthy();
  });

  it('un ejercicio de hoy se puede sumar a la rutina, y lo que faltó queda saltado (HU-GYM-10 y 16)', async () => {
    await abrirApp();
    await tocar('Seguir entrenando');
    expect(await boton('Press de banca, hecho. 42,5×8 R1')).toBeTruthy();
    await tocar('+ Agregar solo por hoy');
    await escribir('Nombre del ejercicio', 'Fondos');
    await tocar(/como ejercicio nuevo/);
    await tocar('Pecho');
    await tocar('Crear "Fondos"');
    await tocar(/^Fondos, pendiente/);
    await anotar('0', '12', '2');
    expect(await boton('Serie 1: PC × 12 · RIR 2. Corregir')).toBeTruthy();
    await tocar('Terminar ejercicio');
    await tocar('Dejarlo vacío');
    await titulo('Remo');
    await tocar('Volver');
    expect(await ver('2 de 3')).toBeTruthy();

    await tocar('Terminar');
    expect(await titulo('Antes de cerrar Torso')).toBeTruthy();
    expect(screen.getByText('Hoy agregaste Fondos.')).toBeTruthy();
    expect(screen.getByText('Quedó sin hacer Remo.')).toBeTruthy();
    await elegir(/^Guardar en la rutina/);
    await tocar('Terminar y ver resumen');

    expect(await titulo('Torso: 2 de 3')).toBeTruthy();
    expect(screen.getByText('Próxima: 42,5 × 9 · RIR 1')).toBeTruthy();
    expect(screen.getByText('saltado')).toBeTruthy();
    expect(await screen.findByText(/mañana toca/)).toBeTruthy();
    await waitFor(async () =>
      expect(await leerBloquesDelDia('2026-12-28')).toMatchObject([
        { estado: 'hecho', resumen: '2 de 3' },
      ]),
    );
    await waitFor(async () =>
      expect(await leer('select estado from ciclo_dia')).toEqual([{ estado: 'hecho' }]),
    );
    await waitFor(async () =>
      expect(await leer('select id from rutina_ejercicio where borrado_en is null')).toHaveLength(
        3,
      ),
    );
    expect(await Notifications.getPresentedNotificationsAsync()).toEqual([]);
  });

  it('la próxima vez trae el objetivo, dice cuánto cambió y avisa el récord (HU-GYM-12, 15 y 16)', async () => {
    mockAhora = new Date(2027, 0, 1, 18);
    await crearBloque({
      fecha: '2027-01-01',
      area: 'gimnasio',
      titulo: 'Torso',
      tramo: { inicio: h(18), fin: h(19) },
      objeto: { tipo: 'rutina', id: ids.torso },
    });
    await comenzarDia('2027-01-01', null);
    await abrirApp('/');
    // Sin decidir la falta del martes, la app igual deja entrenar.
    await tocar(/^Torso, /);
    await tocar('Empezar');
    await tocar('Seguir: Press de banca');
    expect(await ver('Anterior (hace 4 días)')).toBeTruthy();
    expect(screen.getByText('42,5 × 8 · RIR 1')).toBeTruthy();
    expect(screen.getByText('42,5 × 9 · RIR 1')).toBeTruthy();
    expect(screen.getByLabelText('Reps').props.value).toBe('9');
    await tocar('Más Reps');
    await tocar('Guardar serie');
    expect(await boton(/^Serie 1: 42,5 × 10 · RIR 1, \+1 frente al objetivo/)).toBeTruthy();
    // 42,5 × (1 + 11 / 30) = 58,1
    expect(screen.getByText('58,1 kg (+2,8 vs la última)')).toBeTruthy();
    await tocar('Terminar ejercicio');
    expect(await ver(/superaste el objetivo\. Sube a 45 × 8 · RIR 1/)).toBeTruthy();
    await tocar(/^Guardar y seguir/);
    await titulo('Remo');
    await tocar('Volver');
    await tocar('Terminar');
    await tocar('Terminar y ver resumen');

    expect(await ver('Récord · Press de banca')).toBeTruthy();
    expect(screen.getByText('1RM 58,1 kg · antes 55,3')).toBeTruthy();
    expect(screen.getByText('+1 · récord')).toBeTruthy();
    expect(screen.getByText('+25 %')).toBeTruthy();
    await waitFor(async () =>
      expect(await leer("select grupo, tipo, texto from aviso where tipo = 'record'")).toEqual([
        {
          grupo: 'logros',
          tipo: 'record',
          texto: 'Récord en Press de banca: 1RM 58,1 kg, antes 55,3 kg.',
        },
      ]),
    );
    await waitFor(async () =>
      expect(await leerBloquesDelDia('2027-01-01')).toMatchObject([
        {
          resumen: '1 de 3 · 1 récord',
          detalle: expect.stringMatching(
            /^1 de 3 ejercicios · \d series? · récord en Press de banca, 58,1 kg$/,
          ),
          minutos: expect.any(Number),
        },
      ]),
    );
  });

  it('corregir una sesión terminada quita el récord que ya no lo es', async () => {
    await abrirApp('/');
    await tocar('Ver el día');
    await tocar(/^Torso, /);
    await tocar('Corregir');
    await tocar(/^Press de banca, hecho/);
    await tocar(/^Serie 1:/);
    const reps = (await screen.findAllByLabelText('Reps')).at(-1)!;
    await fireEvent.changeText(reps, '6');
    await tocar('Guardar');
    await boton(/^Serie 1: 42,5 × 6/);
    await tocar('Volver');
    await tocar('Terminar');
    await tocar('Terminar y ver resumen');
    await titulo('Torso: 1 de 3');
    expect(await ver('−3')).toBeTruthy();
    await waitFor(async () =>
      expect(
        await leer("select id from aviso where borrado_en is null and tipo = 'record'"),
      ).toEqual([]),
    );
  });

  it('salir sin series deja el entreno planeado', async () => {
    mockAhora = new Date(2027, 0, 2, 18);
    await abrirApp();
    await tocar('Empezar');
    await tocar('Terminar');
    await tocar('Salir');
    await waitFor(async () =>
      expect(await leerBloquesDelDia('2027-01-02')).toMatchObject([
        { titulo: 'Pierna', estado: 'planeado' },
      ]),
    );
  });

  it('un entreno fuera del plan se registra en su herramienta (HU-HOY-12)', async () => {
    await comenzarDia('2027-01-02', null);
    await abrirApp('/');
    await tocar('Registrar algo que hice');
    await tocar('Gimnasio');
    await tocar('Seguir');
    expect(await ver('¿Qué rutina haces?')).toBeTruthy();
    await tocar('Marcar como hecho sin series');
    await waitFor(async () =>
      expect((await leerBloquesDelDia('2027-01-02')).map(({ estado }) => estado).sort()).toEqual([
        'hecho',
        'planeado',
      ]),
    );
  });
});
