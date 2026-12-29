import { ratoReciente, tiempoUtil, ventanaDelDia } from './dia';

it('la línea empieza a la hora de despertar, en punto, y llega a la medianoche', () => {
  expect(ventanaDelDia(390, [], 600)).toEqual({ inicio: 360, fin: 1440 });
  expect(ventanaDelDia(null, [])).toEqual({ inicio: 360, fin: 1440 });
});

it('se estira para no esconder un bloque ni la hora actual', () => {
  expect(ventanaDelDia(480, [{ inicio: 315, fin: 345 }], 600).inicio).toBe(300);
  expect(ventanaDelDia(480, [], 130).inicio).toBe(120);
  expect(ventanaDelDia(480, [{ inicio: 1400, fin: 1500 }]).fin).toBe(1500);
});

it('el tiempo útil va de ahora, de 5 en 5, a la hora de cierre', () => {
  expect(tiempoUtil(360, 1260, 603)).toEqual({ inicio: 605, fin: 1260 });
  expect(tiempoUtil(360, 1260, 60)).toEqual({ inicio: 360, fin: 1260 });
});

it('propone la última media hora al registrar algo hecho', () => {
  expect(ratoReciente(607)).toEqual({ inicio: 575, fin: 605 });
  expect(ratoReciente(2)).toEqual({ inicio: 0, fin: 5 });
});
