import { escribirNumero, leerNumero } from './numero';

it.each([
  ['17,5', 17.5],
  ['17.5', 17.5],
  [' 80 ', 80],
  ['80,', 80],
  ['', null],
  ['-3', null],
  ['1.250,5', null],
  ['abc', null],
])('lee "%s"', (texto, numero) => {
  expect(leerNumero(texto)).toBe(numero);
});

it('escribe con coma decimal', () => {
  expect([escribirNumero(2.5), escribirNumero(80), escribirNumero(1.25)]).toEqual([
    '2,5',
    '80',
    '1,25',
  ]);
});
