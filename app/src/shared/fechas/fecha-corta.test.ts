import { formatearFechaCorta } from './fecha-corta';

describe('formatearFechaCorta', () => {
  it.each([
    ['2026-12-14', 'lun 14 dic'],
    ['2026-01-01', 'jue 1 ene'],
    ['2028-02-29', 'mar 29 feb'],
  ])('%s es "%s"', (fecha, texto) => expect(formatearFechaCorta(fecha)).toBe(texto));

  it('una fecha inválida queda vacía', () => expect(formatearFechaCorta('ayer')).toBe(''));
});
