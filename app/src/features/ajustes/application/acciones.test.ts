/** @jest-environment ./src/shared/pruebas/entorno-sqlite.js */
import { guardarFila, idDeArea, nuevoId, usarBase } from '@/shared/datos';
import { useBaseAbierta } from '@/shared/datos/base';
import { abrirDePrueba } from '@/shared/pruebas/sqlite';

import { cambiarHorario, elegirAreas } from './acciones';

const ENTRE_SEMANA = { despertar: 360, cierre: 1260 };
const areas = () =>
  usarBase().base.getAll('select area, estado, pausada_desde from area_config order by area');

beforeEach(() => {
  const dueno = nuevoId();
  useBaseAbierta.setState({ abierta: { base: abrirDePrueba(`${dueno}.db`), dueno } });
});

it('activa las elegidas y apaga las que se quitan (HU-AJU-02)', async () => {
  await elegirAreas([]);
  expect(await areas()).toEqual([]);
  await elegirAreas(['gimnasio', 'lectura']);
  await elegirAreas(['lectura']);
  expect(await areas()).toEqual([
    { area: 'gimnasio', estado: 'apagada', pausada_desde: null },
    { area: 'lectura', estado: 'activa', pausada_desde: null },
  ]);
});

it('un área en pausa sigue en pausa si no se activa', async () => {
  const id = idDeArea(usarBase().dueno, 'gimnasio');
  await guardarFila('area_config', id, {
    area: 'gimnasio',
    estado: 'pausa',
    pausada_desde: '2026-12-20',
  });
  await elegirAreas([]);
  expect(await areas()).toMatchObject([{ estado: 'pausa', pausada_desde: '2026-12-20' }]);
  await elegirAreas(['gimnasio']);
  expect(await areas()).toMatchObject([{ estado: 'activa', pausada_desde: null }]);
});

it('guarda el horario, también el del fin de semana (HU-AJU-03)', async () => {
  const leer = () =>
    usarBase().base.get('select hora_despertar, hora_cierre, horario_fin_semana from perfil');
  const finDeSemana = { despertar: 480, cierre: 1320 };
  expect(await cambiarHorario({ entreSemana: ENTRE_SEMANA, finDeSemana })).toBeNull();
  expect(await leer()).toEqual({
    hora_despertar: '06:00',
    hora_cierre: '21:00',
    horario_fin_semana: '{"hora_despertar":"08:00","hora_cierre":"22:00"}',
  });
  await cambiarHorario({ entreSemana: ENTRE_SEMANA, finDeSemana: null });
  expect(await leer()).toMatchObject({ horario_fin_semana: null });
});

it('no guarda un horario incompleto y dice qué parte falla', async () => {
  expect(
    await cambiarHorario({ entreSemana: { despertar: null, cierre: 1260 }, finDeSemana: null }),
  ).toEqual({ parte: 'entreSemana', falla: 'falta_despertar' });
  expect(
    await cambiarHorario({
      entreSemana: ENTRE_SEMANA,
      finDeSemana: { despertar: 600, cierre: 300 },
    }),
  ).toEqual({ parte: 'finDeSemana', falla: 'cierre_antes' });
  expect(await usarBase().base.getAll('select id from perfil')).toEqual([]);
});
