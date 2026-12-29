import type { Marca } from './calculos';
import { SUGERIDO } from './ejercicio';
import {
  buscarRecord,
  compararConRutina,
  elQueSigue,
  finDeSesion,
  medirDescanso,
  mejorMarca,
  precargar,
  resumirSesion,
  type EjercicioEnSesion,
} from './sesion';

const m = (peso: number, reps: number, rir = 1): Marca => ({ peso, reps, rir });
const HORA = '2026-12-28T18:00:00.000Z';
const crear = (
  id: string,
  series: readonly Marca[],
  resto: Partial<EjercicioEnSesion> = {},
): EjercicioEnSesion => ({
  ejercicio: { id, nombre: id, grupo: 'pecho', secundario: null, vibrar: true, ...SUGERIDO },
  previstas: 3,
  terminado: series.length > 0,
  objetivo: null,
  proximo: null,
  series: series.map((serie, i) => ({ ...serie, id: `${id}${i}`, hechaEn: HORA, descanso: null })),
  anterior: null,
  marca: null,
  ...resto,
});
const antes = (...series: Marca[]) => ({ fecha: '2026-12-19', series });

describe('cuál sigue', () => {
  it('el primero pendiente, o el que ya se empezó', () => {
    const lista = [crear('a', [m(1, 1)]), crear('b', []), crear('c', [])];
    expect(elQueSigue(lista)?.ejercicio.id).toBe('b');
    const conC = [...lista.slice(0, 2), crear('c', [m(1, 1)], { terminado: false })];
    expect(elQueSigue(conC)?.ejercicio.id).toBe('c');
    expect(elQueSigue(conC, 'c')?.ejercicio.id).toBe('b');
    expect(elQueSigue([crear('a', [m(1, 1)])])).toBeNull();
  });
});

it('la mejor marca es el récord que más subió o, sin récords, el 1RM más alto', () => {
  const pesado = crear('pierna', [m(100, 5)], { marca: 200 });
  expect(mejorMarca([crear('curl', [m(10, 8)]), pesado])).toEqual({
    nombre: 'pierna',
    unoRm: 120,
    esRecord: false,
  });
  const record = crear('curl', [m(10, 8)], { marca: 12 });
  expect(mejorMarca([pesado, record])).toMatchObject({ nombre: 'curl', esRecord: true });
  expect(mejorMarca([crear('fondos', [m(0, 12)])])).toBeNull();
});

it('precarga el objetivo; si no, lo mejor de la última vez; si no, la serie anterior', () => {
  const anterior = antes(m(18, 9), m(18, 10));
  expect(precargar(crear('a', [], { objetivo: m(20, 9, 2), anterior }))).toEqual(m(20, 9, 2));
  expect(precargar(crear('a', [], { anterior }))).toEqual(m(18, 10));
  expect(precargar(crear('a', [m(10, 12, 3)]))).toMatchObject(m(10, 12, 3));
  expect(precargar(crear('a', []))).toBeNull();
});

it('es récord solo si supera una marca anterior (HU-GYM-15)', () => {
  expect(buscarRecord(crear('a', [m(45, 8)], { marca: 57.3 }))).toMatchObject({
    unoRm: 58.5,
    antes: 57.3,
  });
  expect(buscarRecord(crear('a', [m(45, 8)], { marca: 58.5 }))).toBeNull();
  expect(buscarRecord(crear('a', [m(45, 8)]))).toBeNull();
});

describe('los números de la sesión', () => {
  const lista = [
    crear('a', [m(50, 10)], { objetivo: m(50, 9), anterior: antes(m(40, 10)), marca: 60 }),
    crear('b', [m(20, 7)], { objetivo: m(20, 9) }),
    crear('c', [m(10, 10)], { terminado: false, anterior: antes(m(10, 10), m(10, 10)) }),
    crear('d', []),
  ];
  it('en curso, el que va a la mitad aún no se compara', () => {
    expect(resumirSesion(lista, true)).toMatchObject({
      hechos: 2,
      total: 4,
      volumen: 740,
      cambio: 25,
      objetivos: { cumplidos: 1, de: 2 },
    });
  });
  it('al terminar cuenta todo lo que tiene series', () => {
    const resumen = resumirSesion(lista, false);
    expect(resumen).toMatchObject({ hechos: 3, cambio: 0 });
    expect(resumen.records.map(({ nombre }) => nombre)).toEqual(['a']);
  });
});

it('dice qué se agregó y qué se quitó frente a la rutina', () =>
  expect(compararConRutina(['a', 'c'], ['a', 'b'])).toEqual({ agregados: ['c'], quitados: ['b'] }));

it('mide el descanso real, y no el de quien volvió horas después', () => {
  expect(medirDescanso(HORA, new Date('2026-12-28T18:02:12Z'))).toBe(132);
  expect(medirDescanso(HORA, new Date('2026-12-28T20:00:00Z'))).toBeNull();
});

it('una sesión olvidada termina poco después de la última serie', () => {
  const a = (hora: string) => finDeSesion(HORA, new Date(hora)).toISOString();
  expect(a('2026-12-28T18:05:00Z')).toBe('2026-12-28T18:05:00.000Z');
  expect(a('2026-12-28T23:00:00Z')).toBe('2026-12-28T18:30:00.000Z');
});
