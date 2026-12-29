import { formatearFechaCorta, formatearFechaLarga } from './fecha-corta';

it('la fecha larga va completa y con mayúscula', () => {
  expect(formatearFechaLarga('2026-12-22')).toBe('Martes 22 de diciembre');
  expect(formatearFechaLarga('2026-12-26')).toBe('Sábado 26 de diciembre');
  expect(formatearFechaLarga('ayer')).toBe('');
});

describe('formatearFechaCorta', () => {
  it.each([
    ['2026-12-14', 'lun 14 dic'],
    ['2026-01-01', 'jue 1 ene'],
    ['2028-02-29', 'mar 29 feb'],
  ])('%s es "%s"', (fecha, texto) => expect(formatearFechaCorta(fecha)).toBe(texto));

  it('una fecha inválida queda vacía', () => expect(formatearFechaCorta('ayer')).toBe(''));
});
