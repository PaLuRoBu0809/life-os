import { anchoDeBarra, formatearNumero, indicesConRotulo, resumirGrafica } from './grafica-datos';

describe('formatearNumero', () => {
  it.each([
    [0, '0'],
    [82.5, '82,5'],
    [1250, '1.250'],
    [1234567.89, '1.234.567,9'],
    [-3.25, '-3,2'],
    [-0.01, '0'],
  ])('%d es "%s"', (valor, texto) => expect(formatearNumero(valor)).toBe(texto));
});

describe('indicesConRotulo', () => {
  it('rotula todo si cabe', () => expect(indicesConRotulo(3, 4)).toEqual([0, 1, 2]));
  it('reparte e incluye los extremos', () =>
    expect(indicesConRotulo(28, 4)).toEqual([0, 9, 18, 27]));
  it('aguanta los casos sin espacio o sin datos', () => {
    expect(indicesConRotulo(0, 4)).toEqual([]);
    expect(indicesConRotulo(5, 1)).toEqual([4]);
  });
});

describe('anchoDeBarra', () => {
  it('con pocas barras no pasa del máximo', () => {
    expect(anchoDeBarra(260, 1)).toBe(40);
    expect(anchoDeBarra(260, 3)).toBe(40);
  });
  it('con muchas barras deja aire entre ellas y nunca desaparece', () => {
    expect(anchoDeBarra(270, 28)).toBeCloseTo(6.5);
    expect(anchoDeBarra(10, 400)).toBe(1);
  });
});

describe('resumirGrafica', () => {
  it('dice de dónde a dónde, con unidad y fechas', () => {
    expect(
      resumirGrafica('Banca', 'kg', [
        { fecha: '2026-12-07', valor: 80 },
        { fecha: '2026-12-14', valor: 82.5 },
      ]),
    ).toBe('Banca: de 80 kg el lun 7 dic a 82,5 kg el lun 14 dic, 2 registros');
  });
  it('sin datos lo dice', () => expect(resumirGrafica('Banca', 'kg', [])).toBe('Banca: sin datos'));
});
