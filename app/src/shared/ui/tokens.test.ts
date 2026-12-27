import { COLOR, COLOR_AREA, COLOR_ESTADO, COLOR_GOOGLE, TIPOGRAFIA } from './tokens';

const luminancia = (hex: string): number => {
  const canal = (desde: number) => {
    const c = parseInt(hex.slice(desde, desde + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
};

const contraste = (a: string, b: string): number => {
  const [claro = 0, oscuro = 0] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (oscuro + 0.05);
};

describe('tokens', () => {
  it('calcula bien el contraste máximo', () => {
    expect(contraste('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
  });

  it.each(Object.entries({ ...COLOR_AREA, ...COLOR_ESTADO, google: COLOR_GOOGLE }))(
    'el texto de %s se lee sobre su fondo suave y sobre blanco (RNF-04)',
    (_nombre, { texto, suave }) => {
      expect(contraste(texto, suave)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(texto, COLOR.superficie)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(['tinta', 'tinta-media', 'tinta-suave'] as const)(
    '%s se lee sobre el fondo y las tarjetas (RNF-04)',
    (token) => {
      expect(contraste(COLOR[token], COLOR.fondo)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(COLOR[token], COLOR.superficie)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('ningún texto baja de 11', () => {
    const tamanos = Object.values(TIPOGRAFIA).map(({ tamano }) => tamano);
    expect(Math.min(...tamanos)).toBe(11);
  });
});
