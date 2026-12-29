import { sumarDias } from '@/shared/fechas/momento';

import {
  abreviar,
  agruparDias,
  descansoSeguido,
  diaEn,
  proximaPosicion,
  quitarRutina,
  recorrerCiclo,
  type DiaDeCiclo,
} from './ciclo';

const PASOS = ['torso', 'pierna', null, null, 'pecho', 'brazo', 'pierna', null, null];
const LUNES = '2026-12-28';
const recorrer = (fijados: readonly DiaDeCiclo[], dias: number) =>
  recorrerCiclo(PASOS, fijados, sumarDias(LUNES, dias), sumarDias);

it('la proyección parte del paso elegido y al terminar vuelve al primero (HU-GYM-06)', () => {
  const dias = recorrer([diaEn(PASOS, LUNES, { vuelta: 1, orden: 8 })], 3);
  expect(dias.map(({ vuelta, orden, rutinaId }) => [vuelta, orden, rutinaId])).toEqual([
    [1, 8, null],
    [1, 9, null],
    [2, 1, 'torso'],
    [2, 2, 'pierna'],
  ]);
});

it('"solo por hoy" no mueve lo que sigue (HU-GYM-08)', () => {
  const hoy = { ...diaEn(PASOS, LUNES, { vuelta: 1, orden: 1 }), rutinaId: 'brazo' };
  expect(recorrer([hoy], 1).map(({ rutinaId }) => rutinaId)).toEqual(['brazo', 'pierna']);
});

it('un día fijado cambia los siguientes: así se corre el ciclo', () => {
  const inicio = diaEn(PASOS, LUNES, { vuelta: 1, orden: 2 });
  const corrido = diaEn(PASOS, sumarDias(LUNES, 1), { vuelta: 1, orden: 2 });
  expect(recorrer([inicio, corrido], 2).map(({ orden }) => orden)).toEqual([2, 2, 3]);
});

it('sin pasos o sin un comienzo no hay nada que proyectar', () => {
  expect(recorrer([], 5)).toEqual([]);
  expect(
    recorrerCiclo([], [diaEn(PASOS, LUNES, { vuelta: 1, orden: 1 })], LUNES, sumarDias),
  ).toEqual([]);
});

it('dice qué día de descanso es', () => {
  expect(descansoSeguido(PASOS, 3)).toEqual({ dia: 1, de: 2 });
  expect(descansoSeguido(PASOS, 9)).toEqual({ dia: 2, de: 2 });
  expect(descansoSeguido(PASOS, 1)).toBeNull();
});

it('"seguir desde aquí" busca la próxima vez que aparece (HU-GYM-08)', () => {
  expect(proximaPosicion(PASOS, { vuelta: 1, orden: 3 }, 'pierna')).toEqual({
    vuelta: 1,
    orden: 7,
  });
  expect(proximaPosicion(PASOS, { vuelta: 1, orden: 3 }, 'torso')).toEqual({ vuelta: 2, orden: 1 });
  expect(proximaPosicion(PASOS, { vuelta: 1, orden: 3 }, 'otra')).toBeNull();
});

it('quitar una rutina conserva lo que toca hoy (HU-GYM-03)', () => {
  expect(quitarRutina(PASOS, 6, 'pierna')).toMatchObject({ orden: 5, quitados: [2, 7] });
  // Hoy tocaba la que se borra: pasa a lo que le sigue.
  const { pasos, orden } = quitarRutina(PASOS, 2, 'pierna');
  expect(pasos[orden - 1]).toBeNull();
  expect(quitarRutina(['a', 'b'], 2, 'b').orden).toBe(1);
});

it('junta los días seguidos iguales', () => {
  const dias = recorrer([diaEn(PASOS, LUNES, { vuelta: 1, orden: 2 })], 3);
  expect(agruparDias(dias)).toEqual([
    { desde: LUNES, hasta: LUNES, rutinaId: 'pierna' },
    { desde: '2026-12-29', hasta: '2026-12-30', rutinaId: null },
    { desde: '2026-12-31', hasta: '2026-12-31', rutinaId: 'pecho' },
  ]);
});

it.each([
  ['Torso', 'Tor'],
  ['Pecho y espalda', 'P+E'],
  ['', ''],
])('abrevia "%s"', (nombre, corto) => expect(abreviar(nombre)).toBe(corto));
