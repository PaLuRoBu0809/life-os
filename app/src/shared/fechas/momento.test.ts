import {
  fechaLocal,
  formatearHora,
  formatearMomento,
  inicioDeFecha,
  minutoDesde,
  sumarDias,
} from './momento';

it('cuenta minutos desde un día, también pasada la medianoche', () => {
  expect(minutoDesde('2026-12-28', new Date(2026, 11, 28, 7, 30))).toBe(450);
  expect(minutoDesde('2026-12-28', new Date(2026, 11, 29, 0, 15))).toBe(1455);
  expect(minutoDesde('2026-12-31', new Date(2027, 0, 1, 1, 0))).toBe(1500);
});

it('suma días sin salirse del calendario', () => {
  expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01');
  expect(sumarDias('2026-03-01', -1)).toBe('2026-02-28');
  expect(fechaLocal(inicioDeFecha('2026-12-28'))).toBe('2026-12-28');
});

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
