import { describe, expect, it } from 'vitest';
import { diaDeLaSemana, diasEntre, estaEntre, fechaLocal, lunesDeLaSemana, rangoDeFechas, sumarDias } from './fechas.ts';

describe('fechas locales', () => {
  it('fechaLocal usa la fecha del dispositivo', () => {
    expect(fechaLocal(new Date(2026, 11, 5, 23, 30))).toBe('2026-12-05');
  });

  it('suma días cruzando meses y años', () => {
    expect(sumarDias('2026-12-30', 3)).toBe('2027-01-02');
    expect(sumarDias('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('cuenta días entre fechas', () => {
    expect(diasEntre('2026-12-01', '2026-12-15')).toBe(14);
    expect(diasEntre('2026-12-15', '2026-12-01')).toBe(-14);
  });

  it('día de la semana y lunes de la semana', () => {
    expect(diaDeLaSemana('2026-12-13')).toBe(0); // domingo
    expect(lunesDeLaSemana('2026-12-13')).toBe('2026-12-07');
    expect(lunesDeLaSemana('2026-12-14')).toBe('2026-12-14');
    expect(lunesDeLaSemana('2026-12-17')).toBe('2026-12-14');
  });

  it('rango de fechas incluye los extremos', () => {
    expect(rangoDeFechas('2026-12-14', '2026-12-16')).toEqual(['2026-12-14', '2026-12-15', '2026-12-16']);
    expect(rangoDeFechas('2026-12-16', '2026-12-14')).toEqual([]);
    expect(estaEntre('2026-12-15', '2026-12-14', '2026-12-16')).toBe(true);
    expect(estaEntre('2026-12-17', '2026-12-14', '2026-12-16')).toBe(false);
  });
});
