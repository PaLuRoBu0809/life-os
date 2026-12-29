import { fechaLocal, formatearHora, formatearMomento } from './momento';

it.each([
  [0, 5, '12:05 am'],
  [9, 0, '9:00 am'],
  [12, 30, '12:30 pm'],
  [23, 59, '11:59 pm'],
])('%i:%i se lee %s', (horas, minutos, texto) => {
  expect(formatearHora(new Date(2026, 11, 28, horas, minutos))).toBe(texto);
});

it('usa el día del teléfono, también cerca de la medianoche', () => {
  expect(fechaLocal(new Date(2026, 11, 28, 23, 59))).toBe('2026-12-28');
  expect(fechaLocal(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
});

it('dice hoy o la fecha', () => {
  const ahora = new Date(2026, 11, 28, 18, 0);
  expect(formatearMomento(new Date(2026, 11, 28, 10, 12), ahora)).toBe('hoy, 10:12 am');
  expect(formatearMomento(new Date(2026, 11, 27, 22, 0), ahora)).toBe('dom 27 dic, 10:00 pm');
});
