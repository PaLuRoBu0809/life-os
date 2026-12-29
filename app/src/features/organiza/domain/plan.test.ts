import type { BloqueDelDia, Sugerencia } from '@/shared/bloques/proveedor';

import { minutosPorArea, proponerFoco, repartirIdeas, sugerirAligerar } from './plan';

const bloque = (id: string, inicio: number, fin: number, area = 'gimnasio'): BloqueDelDia =>
  ({ id, inicio, fin, area }) as BloqueDelDia;
const idea = (id: string, minutos: number): Sugerencia =>
  ({ id, minutos, area: 'lectura', titulo: id, motivo: 'x', prioridad: 3 }) as Sugerencia;

const torso = bloque('torso', 420, 495);
const tensores = bloque('tensores', 840, 900, 'aprendizaje');

it('con energía baja propone acortar el más largo o pasar el siguiente', () => {
  expect(sugerirAligerar([tensores, torso])).toEqual({
    acortar: { bloque: torso, a: { inicio: 420, fin: 465 } },
    pasar: tensores,
  });
  const corto = bloque('corto', 600, 630);
  expect(sugerirAligerar([corto])).toEqual({ acortar: null, pasar: corto });
  expect(sugerirAligerar([])).toBeNull();
});

it('propone como foco el más largo y suma los minutos por área', () => {
  expect(proponerFoco([tensores, torso])).toBe(torso);
  expect(proponerFoco([])).toBeNull();
  expect(minutosPorArea([torso, tensores, bloque('otro', 0, 10)])).toEqual([
    { area: 'gimnasio', minutos: 85 },
    { area: 'aprendizaje', minutos: 60 },
  ]);
});

describe('ideas para los huecos', () => {
  const huecos = [
    { inicio: 600, fin: 640 },
    { inicio: 700, fin: 800 },
  ];
  const ideas = [idea('tarea', 90), idea('tema', 30), idea('leer', 30)];
  const repartir = (libres: string[] = [], vueltas = {}) =>
    repartirIdeas(huecos, ideas, { libres, vueltas }).map(({ idea: una }) => una?.id ?? null);

  it('da a cada hueco la primera que cabe, sin repetir', () => {
    expect(repartir()).toEqual(['tema', 'tarea']);
  });
  it('otra idea pasa a la siguiente y da la vuelta', () => {
    expect(repartir([], { '600-640': 1 })).toEqual(['leer', 'tarea']);
    expect(repartir([], { '600-640': 2 })).toEqual(['tema', 'tarea']);
  });
  it('un hueco que se deja libre no gasta ideas', () => {
    expect(repartir(['600-640'])).toEqual(['tarea']);
  });
  it('la que tiene hora de costumbre espera el hueco donde cabe a esa hora (HU-GYM-07)', () => {
    const conHora = { ...idea('torso', 40), inicio: 730 };
    const repartidas = (libres: string[] = []) =>
      repartirIdeas(huecos, [conHora], { libres, vueltas: {} }).map(({ tramo }) => tramo);
    expect(repartidas()).toEqual([null, { inicio: 730, fin: 770 }]);
    // Si ese hueco se deja libre, va al comienzo de otro donde quepa.
    expect(repartidas(['700-800'])).toEqual([{ inicio: 600, fin: 640 }]);
  });
  it('sin ideas que quepan, el hueco sigue ahí', () => {
    expect(repartirIdeas(huecos, [], { libres: [], vueltas: {} })).toHaveLength(2);
  });
});
