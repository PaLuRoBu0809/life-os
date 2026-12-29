import { escribirHora, formatearMinuto, leerHora } from './hora';

it.each([
  ['00:00', 0, '12:00 am'],
  ['06:05', 365, '6:05 am'],
  ['12:00', 720, '12:00 pm'],
  ['23:59', 1439, '11:59 pm'],
])('%s son %i minutos y se lee %s', (hora, minuto, texto) => {
  expect(leerHora(hora)).toBe(minuto);
  expect(leerHora(`${hora}:00`)).toBe(minuto);
  expect(escribirHora(minuto)).toBe(hora);
  expect(formatearMinuto(minuto)).toBe(texto);
});

it.each([null, undefined, '', '25:00', '9 pm'])('%p no es una hora', (hora) => {
  expect(leerHora(hora)).toBeNull();
});
