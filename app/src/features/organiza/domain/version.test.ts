import { versionDe } from './version';

const situacion = {
  estado: 'pendiente',
  ahora: 400,
  limite: 720,
  cierre: 1260,
  conAreas: true,
} as const;

it.each([
  ['antes del límite, completa', {}, 'completa'],
  ['justo a las 12:00, corta', { ahora: 720 }, 'corta'],
  ['un minuto antes, completa', { ahora: 719 }, 'completa'],
  ['con otro límite', { ahora: 600, limite: 540 }, 'corta'],
  ['ya comenzó el día', { estado: 'en_curso' }, null],
  ['el día ya cerró', { estado: 'cerrado' }, null],
  ['de madrugada', { ahora: 30 }, null],
  ['a la hora de cierre', { ahora: 1260 }, null],
  ['sin áreas activas', { conAreas: false }, null],
] as const)('%s', (_nombre, cambio, esperada) => {
  expect(versionDe({ ...situacion, ...cambio })).toBe(esperada);
});
