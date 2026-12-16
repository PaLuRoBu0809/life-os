import { describe, expect, it } from 'vitest';
import vectores from '../../../../../contracts/vectores-constancia.json';
import { calcularConstancia, constanciaDelHabito, diasDelHabito, type EstadoDelDia } from './constancia.ts';

describe('vectores-constancia (HU-39, ADR 0010)', () => {
  it.each(vectores.casos)('$nombre', ({ dias, esperado }) => {
    expect(calcularConstancia(dias as EstadoDelDia[])).toEqual(esperado);
  });
});

describe('días del hábito en la ventana', () => {
  // Lunes, miércoles y viernes; creado hace mucho.
  const habito = { dias: [1, 3, 5], creadoEn: '2026-01-01' };

  it('marca qué días tocaban y cuáles se registraron', () => {
    // Semana del lunes 2026-12-07 al domingo 2026-12-13.
    const dias = diasDelHabito(habito, [{ fecha: '2026-12-07', estado: 'HECHO' }, { fecha: '2026-12-12', estado: 'PARCIAL' }], '2026-12-13', 7);
    expect(dias).toEqual(['HECHO', 'NO_TOCA', null, 'NO_TOCA', null, 'PARCIAL', 'NO_TOCA']);
  });

  it('hoy sin registro todavía no cuenta y antes de crearlo no tocaba', () => {
    expect(diasDelHabito(habito, [], '2026-12-14', 1)).toEqual(['NO_TOCA']);
    expect(diasDelHabito({ ...habito, creadoEn: '2026-12-10' }, [], '2026-12-12', 4)).toEqual(['NO_TOCA', 'NO_TOCA', null, 'NO_TOCA']);
  });

  it('constancia de 28 días con dos fallos recientes', () => {
    const constancia = constanciaDelHabito(habito, [{ fecha: '2026-12-07', estado: 'HECHO' }], '2026-12-13');
    expect(constancia.dosFallosSeguidos).toBe(true);
    expect(constancia.porcentaje).toBe(8);
  });
});
