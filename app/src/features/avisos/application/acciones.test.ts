/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';

import { guardarFila, nuevoId, usarBase } from '@/shared/datos';
import { useBaseAbierta } from '@/shared/datos/base';
import { abrirDePrueba } from '@/shared/pruebas/sqlite';

import { prepararAvisos } from '../infrastructure/preparar-avisos';
import { mostrarDescanso, programarRecordatorios, quitarDescanso } from './acciones';

const a = (hora: number, minuto = 0) => new Date(2026, 11, 28, hora, minuto);
const bloque = (id: string, hora: number) => ({
  id,
  tipo: 'bloque' as const,
  minuto: hora * 60,
  titulo: `Bloque ${id}`,
  texto: `Empieza ${id}`,
});
const programadas = async () =>
  (await Notifications.getAllScheduledNotificationsAsync()).map(({ identifier }) => identifier);
const bandeja = () =>
  usarBase().base.getAll<{ tipo: string; texto: string }>(
    'select tipo, texto from aviso order by texto',
  );

beforeEach(async () => {
  await SecureStore.deleteItemAsync('lifeos.avisos');
  const dueno = nuevoId();
  useBaseAbierta.setState({ abierta: { base: abrirDePrueba(`${dueno}.db`), dueno } });
  prepararAvisos();
});

it('programa a su hora y repetir no duplica nada', async () => {
  const dia = [8, 9, 10, 11, 12, 13].map((hora) => bloque(`b${hora}`, hora));
  await programarRecordatorios(dia, a(7));
  await programarRecordatorios(dia, a(7));
  expect(await programadas()).toEqual(['b8', 'b9', 'b10', 'b11', 'b12']);
  expect(Notifications.scheduleNotificationAsync).toHaveBeenLastCalledWith(
    expect.objectContaining({
      content: expect.objectContaining({ title: 'Bloque b12', body: 'Empieza b12' }),
      trigger: { type: 'date', date: a(12), channelId: 'recordatorios' },
    }),
  );
  await programarRecordatorios([], a(14));
  expect(await bandeja()).toEqual([
    { tipo: 'recordatorio_bloque', texto: 'Bloque b13. Empieza b13' },
  ]);
});

it('cambiar el plan quita lo que ya no va', async () => {
  await programarRecordatorios([bloque('b8', 8), bloque('b9', 9)], a(7));
  await programarRecordatorios([bloque('b9', 10)], a(7));
  expect(await programadas()).toEqual(['b9']);
});

it('respeta el límite y el silencio que eligió la persona', async () => {
  await guardarFila('config_avisos', usarBase().dueno, {
    limite_diario: 1,
    silencio_desde: '08:00:00',
    silencio_hasta: '09:00:00',
  });
  await programarRecordatorios([bloque('b8', 8), bloque('b9', 9), bloque('b23', 23)], a(7));
  expect(await programadas()).toEqual(['b9']);
  await programarRecordatorios([], a(23, 30));
  expect(await bandeja()).toHaveLength(2);
});

it('lo que ya sonó hoy cuenta para el límite, aunque el plan cambie', async () => {
  const dia = [8, 9, 10, 11, 12].map((hora) => bloque(`b${hora}`, hora));
  await programarRecordatorios(dia, a(7));
  await programarRecordatorios([...dia, bloque('b15', 15), bloque('b16', 16)], a(10, 30));
  // Sonaron 3 (8, 9 y 10): quedan 2.
  expect(await programadas()).toEqual(['b11', 'b12']);
  await programarRecordatorios([bloque('b15', 15), bloque('b16', 16)], a(10, 45));
  expect(await programadas()).toEqual(['b15', 'b16']);
});

it('a la bandeja llega a su hora, y no si el plan cambió antes', async () => {
  await guardarFila('config_avisos', usarBase().dueno, { limite_diario: 1 });
  await programarRecordatorios([bloque('b8', 8), bloque('b9', 9), bloque('b10', 10)], a(7));
  expect(await bandeja()).toEqual([]);
  await programarRecordatorios([bloque('b8', 8), bloque('b9', 9)], a(8, 30));
  await programarRecordatorios([bloque('b8', 8), bloque('b9', 9)], a(9, 30));
  expect(await bandeja()).toEqual([
    { tipo: 'recordatorio_bloque', texto: 'Bloque b9. Empieza b9' },
  ]);
});

it('sin permiso todo va a la bandeja y no vuelve a preguntar (HU-AJU-05)', async () => {
  jest
    .mocked(Notifications.getPermissionsAsync)
    .mockResolvedValueOnce({ granted: false, canAskAgain: false } as never);
  jest.mocked(Notifications.requestPermissionsAsync).mockClear();
  const { aBandeja } = await programarRecordatorios([bloque('b8', 8)], a(7));
  expect(aBandeja[0]?.motivo).toBe('sin_permiso');
  expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  expect(await programadas()).toEqual([]);
  await programarRecordatorios([], a(9));
  expect(await bandeja()).toHaveLength(1);
});

describe('el descanso entre series (HU-GYM-13)', () => {
  const descanso = (momento: Date | null) => ({
    bloqueId: 'b18',
    titulo: 'Torso en curso',
    texto: 'Descansas desde las 6:00 pm',
    alCumplir: momento && { momento, texto: 'Sigue la serie 2' },
  });
  const visibles = async () =>
    (await Notifications.getPresentedNotificationsAsync()).map(({ request }) => request.identifier);

  it('se ve mientras dura, vibra una vez y no lo borra reprogramar el día', async () => {
    await mostrarDescanso(descanso(a(18, 2)));
    await programarRecordatorios([bloque('b20', 20)], a(18));
    expect(await visibles()).toEqual(['descanso-en-curso']);
    expect(await programadas()).toEqual(['descanso-cumplido', 'b20']);
    expect(Notifications.setNotificationChannelAsync).toHaveBeenCalledWith(
      'descanso',
      expect.objectContaining({ sound: null, enableVibrate: true }),
    );
  });

  it('la siguiente serie lo reemplaza, sin vibrar si así lo pidió, y al terminar se quita', async () => {
    await programarRecordatorios([], a(18));
    await mostrarDescanso(descanso(a(18, 2)));
    await mostrarDescanso(descanso(null));
    expect(await visibles()).toEqual(['descanso-en-curso']);
    expect(await programadas()).toEqual([]);
    await quitarDescanso();
    expect(await visibles()).toEqual([]);
  });
});
