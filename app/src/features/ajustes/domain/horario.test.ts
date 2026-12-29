import { horasDelDia, revisarHoras } from './horario';

const entreSemana = { despertar: 360, cierre: 1260 };
const finDeSemana = { despertar: 480, cierre: 1320 };

it('sábado y domingo usan sus horas solo si son distintas', () => {
  const viernes = new Date(2026, 11, 25);
  const sabado = new Date(2026, 11, 26);
  const domingo = new Date(2026, 11, 27);
  expect(horasDelDia({ entreSemana, finDeSemana }, viernes)).toBe(entreSemana);
  expect(horasDelDia({ entreSemana, finDeSemana }, sabado)).toBe(finDeSemana);
  expect(horasDelDia({ entreSemana, finDeSemana }, domingo)).toBe(finDeSemana);
  expect(horasDelDia({ entreSemana, finDeSemana: null }, domingo)).toBe(entreSemana);
});

it('pide la hora de despertar y un cierre posterior', () => {
  expect(revisarHoras({ despertar: null, cierre: 1260 })).toBe('falta_despertar');
  expect(revisarHoras({ despertar: 600, cierre: 600 })).toBe('cierre_antes');
  expect(revisarHoras(entreSemana)).toBeNull();
});
