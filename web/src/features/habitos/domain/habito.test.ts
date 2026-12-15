import { describe, expect, it } from 'vitest';
import { describirDias, esquemaHora, esquemaMeta, esquemaPlan, fraseDelPlan, tocaEnFecha } from './habito.ts';

describe('fraseDelPlan (HU-07, criterio 8)', () => {
  it.each([
    [{ disparador: 'salgo de clase', accion: 'voy al gimnasio' }, 'Si salgo de clase, entonces voy al gimnasio'],
    [{ disparador: 'Si salgo de clase,', accion: 'Entonces voy al gimnasio.' }, 'Si salgo de clase, entonces voy al gimnasio'],
    [{ disparador: '  Termino de almorzar ', accion: 'Leo 10 páginas' }, 'Si termino de almorzar, entonces leo 10 páginas'],
    [{ disparador: '', accion: 'meditar 5 minutos' }, 'Meditar 5 minutos'],
  ])('%o → "%s"', (plan, frase) => {
    expect(fraseDelPlan(plan)).toBe(frase);
  });
});

describe('esquemaPlan (spec 003, criterio 9)', () => {
  it('exige acción y al menos un día', () => {
    expect(esquemaPlan.safeParse({ disparador: '', accion: 'Ir al gimnasio', dias: [1] }).success).toBe(true);
    expect(esquemaPlan.safeParse({ disparador: 'x', accion: '  ', dias: [1] }).success).toBe(false);
    expect(esquemaPlan.safeParse({ disparador: 'x', accion: 'Ir', dias: [] }).success).toBe(false);
    expect(esquemaPlan.safeParse({ disparador: 'x', accion: 'Ir', dias: [7] }).success).toBe(false);
  });
});

describe('esquemaMeta y esquemaHora', () => {
  const meta = { descripcion: 'Sesiones por semana', unidad: 'sesiones', periodo: 'SEMANAL' } as const;

  it('la meta es un entero entre 1 y 99', () => {
    expect(esquemaMeta.safeParse({ ...meta, valor: 3 }).success).toBe(true);
    expect(esquemaMeta.safeParse({ ...meta, valor: 0 }).success).toBe(false);
    expect(esquemaMeta.safeParse({ ...meta, valor: 2.5 }).success).toBe(false);
    expect(esquemaMeta.safeParse({ ...meta, valor: 100 }).success).toBe(false);
  });

  it('la hora es HH:MM o vacía', () => {
    expect(esquemaHora.safeParse('07:30').success).toBe(true);
    expect(esquemaHora.safeParse(null).success).toBe(true);
    expect(esquemaHora.safeParse('24:00').success).toBe(false);
    expect(esquemaHora.safeParse('7:30').success).toBe(false);
  });
});

describe('tocaEnFecha', () => {
  it('usa el día de la semana local (0 = domingo)', () => {
    const lunes = new Date(2026, 11, 14);
    const domingo = new Date(2026, 11, 20);
    expect(tocaEnFecha([1, 3, 5], lunes)).toBe(true);
    expect(tocaEnFecha([1, 3, 5], domingo)).toBe(false);
    expect(tocaEnFecha([0], domingo)).toBe(true);
  });
});

describe('describirDias', () => {
  it.each([
    [[0, 1, 2, 3, 4, 5, 6], 'Todos los días'],
    [[1, 2, 3, 4, 5], 'Entre semana'],
    [[6, 0], 'Fin de semana'],
    [[5, 1, 3], 'L, X, V'],
    [[0, 1], 'L, D'],
  ])('%o → "%s"', (dias, texto) => {
    expect(describirDias(dias)).toBe(texto);
  });
});
