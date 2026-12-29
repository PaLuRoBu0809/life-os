import { destinoDe, moverEnLista } from './orden';

it('cambia de puesto al pasar la mitad de la vecina', () => {
  const alturas = [50, 80, 50];
  expect(destinoDe(alturas, 0, 39)).toBe(0);
  expect(destinoDe(alturas, 0, 40)).toBe(1);
  expect(destinoDe(alturas, 0, 105)).toBe(2);
  expect(destinoDe(alturas, 0, 900)).toBe(2);
  expect(destinoDe(alturas, 2, -45)).toBe(1);
  expect(destinoDe(alturas, 0, -100)).toBe(0);
});

it('mueve sin perder ni repetir', () => {
  expect(moverEnLista(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
  expect(moverEnLista(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
  expect(moverEnLista(['a', 'b'], 1, 1)).toEqual(['a', 'b']);
});
