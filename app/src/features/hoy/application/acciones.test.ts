/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import { guardarFila, nuevoId, usarBase } from '@/shared/datos';
import { useBaseAbierta } from '@/shared/datos/base';
import { abrirDePrueba } from '@/shared/pruebas/sqlite';

import {
  asegurarDia,
  cerrarBloque,
  comenzarDia,
  crearBloque,
  devolverBloque,
  guardarLlegada,
  leerBloque,
  moverBloque,
  pasarAManana,
  pasarAOtroDia,
  registrarHecho,
} from './acciones';

const FECHA = '2026-12-28';
const TRAMO = { inicio: 420, fin: 495 };
const fila = (id: string) =>
  usarBase().base.get<Record<string, string>>('select * from bloque where id = ?', [id]);

beforeEach(() => {
  const dueno = nuevoId();
  useBaseAbierta.setState({ abierta: { base: abrirDePrueba(`${dueno}.db`), dueno } });
});

it('crea el bloque a su hora local y el día una sola vez', async () => {
  const id = await crearBloque({ fecha: FECHA, tramo: TRAMO, area: 'lectura', titulo: ' Leer ' });
  await crearBloque({ fecha: FECHA, tramo: { inicio: 600, fin: 660 }, area: 'gimnasio' });
  expect(await leerBloque(id)).toMatchObject({
    ...TRAMO,
    fecha: FECHA,
    titulo: 'Leer',
    estado: 'planeado',
    resumen: null,
  });
  expect((await fila(id)).inicio).toBe(new Date(2026, 11, 28, 7).toISOString());
  expect(await usarBase().base.getAll('select fecha from dia')).toEqual([{ fecha: FECHA }]);
});

it('un cambio de horario no toca el día ya creado (HU-HOY-01)', async () => {
  const { dueno, base } = usarBase();
  const horas = () => base.getAll('select fecha, hora_cierre from dia order by fecha');
  await guardarFila('perfil', dueno, { hora_despertar: '06:00', hora_cierre: '21:00' });
  await asegurarDia('2026-12-28');
  await guardarFila('perfil', dueno, { hora_cierre: '22:30' });
  await asegurarDia('2026-12-28');
  await asegurarDia('2026-12-29');
  expect(await horas()).toEqual([
    { fecha: '2026-12-28', hora_cierre: '21:00' },
    { fecha: '2026-12-29', hora_cierre: '22:30' },
  ]);
});

it('mover cambia la hora y nada más', async () => {
  const id = await crearBloque({ fecha: FECHA, tramo: TRAMO, area: 'lectura', titulo: 'Leer' });
  await moverBloque(id, { inicio: 1200, fin: 1275 });
  expect(await leerBloque(id)).toMatchObject({ inicio: 1200, fin: 1275, titulo: 'Leer' });
  await expect(moverBloque(id, { inicio: 1200, fin: 1200 })).rejects.toThrow();
});

it('el cierre simple se puede corregir (HU-HOY-08)', async () => {
  const id = await crearBloque({ fecha: FECHA, tramo: TRAMO, area: 'proyectos' });
  await cerrarBloque(id, 'no_hecho');
  expect(await fila(id)).toMatchObject({
    estado: 'sin_cerrar',
    resultado: '{"resumen":"No lo hice","motivo":"no_hecho"}',
  });
  await cerrarBloque(id, 'parcial');
  expect(await fila(id)).toMatchObject({
    estado: 'parcial',
    resultado: '{"resumen":"En parte"}',
  });
});

it('pasar a otro día deja el original movido y se puede deshacer (HU-HOY-10)', async () => {
  const objeto = { tipo: 'libro', id: nuevoId() } as const;
  const id = await crearBloque({
    fecha: FECHA,
    tramo: TRAMO,
    area: 'lectura',
    titulo: 'Leer',
    objeto,
  });
  const nuevo = (await pasarAOtroDia(id, '2026-12-29', { inicio: 600, fin: 675 })) ?? '';
  expect(await leerBloque(id)).toMatchObject({ estado: 'movido', fecha: FECHA });
  expect(await leerBloque(nuevo)).toMatchObject({
    fecha: '2026-12-29',
    inicio: 600,
    titulo: 'Leer',
    estado: 'planeado',
    objetoTipo: 'libro',
    objetoId: objeto.id,
  });
  await devolverBloque(id, nuevo);
  expect(await leerBloque(id)).toMatchObject({ estado: 'planeado', ...TRAMO });
  expect(await leerBloque(nuevo)).toMatchObject({ estado: 'quitado' });
});

it('lo que se registra queda hecho a su hora (HU-HOY-12)', async () => {
  const id = await registrarHecho({ fecha: FECHA, tramo: TRAMO, area: 'proyectos' });
  expect(await leerBloque(id)).toMatchObject({ ...TRAMO, estado: 'hecho', resumen: 'Hecho' });
  expect((await fila(id)).origen).toBe('registro_rapido');
});

it('guarda cómo llega y el foco, y no borra lo que no se respondió (HU-HOY-02, 05 y 06)', async () => {
  const dia = () => usarBase().base.getOptional('select energia, horas_sueno, estado from dia');
  await guardarLlegada(FECHA, {});
  expect(await dia()).toBeNull();
  await guardarLlegada(FECHA, { energia: 'baja', sueno: 6.5 });
  await guardarLlegada(FECHA, { energia: 'normal' });
  await comenzarDia(FECHA, null);
  expect(await dia()).toEqual({ energia: 'normal', horas_sueno: 6.5, estado: 'en_curso' });
});

it('pasar a mañana busca el primer rato libre si su hora está ocupada', async () => {
  await guardarFila('perfil', usarBase().dueno, { hora_despertar: '06:00', hora_cierre: '21:00' });
  const crear = (fecha: string) => crearBloque({ fecha, tramo: TRAMO, area: 'lectura' });
  await crear('2026-12-29');
  const nuevo = (await pasarAManana(await crear(FECHA))) ?? '';
  expect(await leerBloque(nuevo)).toMatchObject({ fecha: '2026-12-29', inicio: 495, fin: 570 });
});
