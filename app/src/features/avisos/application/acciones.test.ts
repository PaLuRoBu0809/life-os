/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import * as Notifications from 'expo-notifications';

import { guardarFila, nuevoId, usarBase } from '@/shared/datos';
import { useBaseAbierta } from '@/shared/datos/base';
import { abrirDePrueba } from '@/shared/pruebas/sqlite';

import { prepararAvisos } from '../infrastructure/preparar-avisos';
import { probarRecordatorio, programarRecordatorios } from './acciones';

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

beforeEach(() => {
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
  expect(await bandeja()).toEqual([{ tipo: 'recordatorio_bloque', texto: 'Empieza b13' }]);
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
  expect(await bandeja()).toHaveLength(2);
});

it('la prueba en horas de silencio no suena y queda en la bandeja', async () => {
  const { aBandeja } = await probarRecordatorio(a(23));
  expect(aBandeja[0]?.motivo).toBe('silencio');
  expect(await programadas()).toEqual([]);
  expect(await bandeja()).toHaveLength(1);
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
  expect(await bandeja()).toHaveLength(1);
});
