import {
  buscarEjercicios,
  elegirGrupo,
  esElMismo,
  formatearDescanso,
  leerDescanso,
} from './ejercicio';

const LISTA = ['Remo con mancuerna', 'Remo con barra', 'Press de banca', 'Elevación lateral'].map(
  (nombre) => ({ nombre }),
);
const buscar = (texto: string) => buscarEjercicios(LISTA, texto).map(({ nombre }) => nombre);

it.each([
  ['press banca', 'Press de banca', true],
  ['Elevaciones laterales', 'elevación lateral', true],
  ['Press inclinado', 'Press de banca', false],
  ['', '', false],
])('"%s" y "%s"', (uno, otro, igual) => expect(esElMismo(uno, otro)).toBe(igual));

it('busca por el comienzo de cada palabra y sin tildes', () => {
  expect(buscar('remo')).toEqual(['Remo con mancuerna', 'Remo con barra']);
  expect(buscar('ban pre')).toEqual(['Press de banca']);
  expect(buscar('elevacion')).toEqual(['Elevación lateral']);
  expect(buscar('')).toHaveLength(4);
  expect(buscar('sentadilla')).toEqual([]);
});

it('el primer grupo elegido es el principal y el segundo se reemplaza', () => {
  expect(elegirGrupo([], 'espalda')).toEqual(['espalda']);
  expect(elegirGrupo(['espalda', 'biceps'], 'hombro')).toEqual(['espalda', 'hombro']);
  expect(elegirGrupo(['espalda', 'biceps'], 'espalda')).toEqual(['biceps']);
});

it('escribe y lee el descanso en minutos y segundos (HU-GYM-05)', () => {
  expect([formatearDescanso(150), formatearDescanso(60), formatearDescanso(5)]).toEqual([
    '2:30',
    '1:00',
    '0:05',
  ]);
  expect(['2:30', '2', '0:45', '2:75', '20:00', 'x', ''].map(leerDescanso)).toEqual([
    150,
    120,
    45,
    null,
    null,
    null,
    null,
  ]);
});
