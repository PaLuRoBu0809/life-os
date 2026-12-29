import vectores from '../../../../../contracts/vectores-fuerza.json';
import {
  calcularCambio,
  calcularVolumen,
  compararConObjetivo,
  esEfectiva,
  mejorSerie,
  mejorUnoRm,
  proponerObjetivo,
  resultadoDelEjercicio,
  type Marca,
} from './calculos';

const s = (peso: number, reps: number, rir = 1): Marca => ({ peso, reps, rir });
const OBJETIVO = s(20, 9, 2);

it.each(vectores.casos)('$nombre', ({ series, esperado }) => {
  expect(mejorUnoRm(series)).toEqual(esperado.mejor);
  expect(calcularVolumen(series)).toBe(esperado.volumen);
  expect(series.filter((serie) => esEfectiva(serie, vectores.umbralRir))).toHaveLength(
    esperado.efectivas,
  );
});

it.each([
  ['una repetición más', s(20, 10), 1],
  ['igual, aunque quedaran menos en reserva', s(20, 9, 0), 0],
  ['una menos', s(20, 8), -1],
  ['menos repeticiones con más peso', s(22, 8), 3],
  ['más repeticiones con menos peso', s(18, 10), -3],
])('frente a 20 × 9: %s', (_, serie, diferencia) =>
  expect(compararConObjetivo(serie, OBJETIVO)).toBe(diferencia),
);

it('con peso corporal solo cuentan las repeticiones', () => {
  expect(compararConObjetivo(s(0, 14), s(0, 12))).toBe(2);
  expect(mejorSerie([s(0, 10), s(0, 12), s(0, 9)])).toEqual(s(0, 12));
});

it('el resultado es el de la mejor serie: cansarse en las últimas no es fallar', () => {
  expect(resultadoDelEjercicio([s(55, 8, 2), s(55, 8), s(55, 7)], s(55, 8, 2))).toBe(0);
  expect(resultadoDelEjercicio([s(55, 8)], null)).toBeNull();
  expect(resultadoDelEjercicio([], OBJETIVO)).toBeNull();
});

it('el cambio de volumen va en porcentaje entero', () => {
  expect(calcularCambio(2120, 2000)).toBe(6);
  expect(calcularCambio(500, 0)).toBeNull();
});

describe('qué intentar la próxima vez (HU-GYM-14)', () => {
  it.each([
    ['superó en todas: sube el peso', [s(20, 10, 2), s(20, 9), s(20, 9)], 'subir', s(22, 8, 2)],
    ['superó solo en una: una repetición más', [s(20, 10), s(20, 7)], 'subir', s(20, 10, 2)],
    ['igualó: se mantiene', [s(20, 9), s(20, 8)], 'mantener', OBJETIVO],
    ['falló por poco: se mantiene', [s(20, 8), s(20, 7)], 'mantener', OBJETIVO],
    ['falló por mucho: baja el peso', [s(20, 6), s(20, 5)], 'bajar', s(18, 9, 2)],
  ])('%s', (_, series, tipo, esperado) =>
    expect(proponerObjetivo(series, OBJETIVO, 2)).toEqual({ tipo, ...esperado }),
  );

  it('sin objetivo propone repetir la mejor serie', () =>
    expect(proponerObjetivo([s(20, 8), s(20, 9)], null, 2)).toEqual({
      tipo: 'mantener',
      ...s(20, 9),
    }));

  it('con peso corporal sube repeticiones', () =>
    expect(proponerObjetivo([s(0, 13)], s(0, 12), 2.5)).toEqual({ tipo: 'subir', ...s(0, 13) }));

  it('sin series no propone nada', () => expect(proponerObjetivo([], OBJETIVO, 2)).toBeNull());
});
