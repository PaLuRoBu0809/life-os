import { aPorcentaje, limitarProporcion } from './proporcion';

describe('proporción', () => {
  it.each([
    [-0.2, 0],
    [0, 0],
    [0.6, 0.6],
    [1.4, 1],
    [Infinity, 1],
    [NaN, 0],
  ])('limita %p a %p', (valor, esperado) => {
    expect(limitarProporcion(valor)).toBe(esperado);
  });

  it('redondea el porcentaje', () => {
    expect(aPorcentaje(0.786)).toBe(79);
  });
});
