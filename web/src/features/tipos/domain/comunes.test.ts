import { describe, expect, it } from 'vitest';
import { diasDesdeLaUltimaSesion, redondear, sesionesDeLaSemana } from './comunes.ts';
import type { CheckInDelTipo, EstadoCheckIn } from './contrato.ts';

const checkIn = (fecha: string, estado: EstadoCheckIn = 'HECHO'): CheckInDelTipo<unknown> => ({
  fecha,
  estado,
  energia: null,
  esfuerzo: null,
  datos: null,
});

describe('cálculos comunes de los tipos', () => {
  it('redondea con decimales fijos', () => {
    expect(redondear(79.1666, 1)).toBe(79.2);
    expect(redondear(66.6)).toBe(67);
  });

  it('cuenta días con sesión en los últimos 7 días (parcial cuenta, no hecho no)', () => {
    const checkIns = [
      checkIn('2026-12-08'),
      checkIn('2026-12-10'),
      checkIn('2026-12-12', 'PARCIAL'),
      checkIn('2026-12-13', 'NO_HECHO'),
      checkIn('2026-12-15'),
    ];
    expect(sesionesDeLaSemana(checkIns, '2026-12-15')).toBe(3);
  });

  it('días desde la última sesión', () => {
    expect(diasDesdeLaUltimaSesion([checkIn('2026-12-05'), checkIn('2026-12-07', 'NO_HECHO')], '2026-12-15')).toBe(10);
    expect(diasDesdeLaUltimaSesion([], '2026-12-15')).toBeNull();
  });
});
