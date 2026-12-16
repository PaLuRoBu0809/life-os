import { describe, expect, it } from 'vitest';
import { describirRelacion, rendimientoDelDia, resumenMindset, type HabitoParaMindset, type RegistroParaMindset } from './mindset.ts';

const TODOS_LOS_DIAS = [0, 1, 2, 3, 4, 5, 6];
const HABITOS: readonly HabitoParaMindset[] = [
  { id: 'mente', tipo: 'BIENESTAR', dias: TODOS_LOS_DIAS, creadoEn: '2026-11-01' },
  { id: 'gym', tipo: 'FUERZA', dias: TODOS_LOS_DIAS, creadoEn: '2026-11-01' },
  { id: 'leer', tipo: 'LECTURA', dias: TODOS_LOS_DIAS, creadoEn: '2026-11-01' },
];

const registro = (habitoId: string, fecha: string, estado: RegistroParaMindset['estado'], datos: unknown = {}): RegistroParaMindset => ({ habitoId, fecha, estado, datos });

describe('rendimiento del día (P-30)', () => {
  it('es el % de los otros hábitos que tocaban y se cumplieron', () => {
    const registros = [registro('gym', '2026-12-10', 'HECHO'), registro('leer', '2026-12-10', 'PARCIAL')];
    expect(rendimientoDelDia(HABITOS, registros, '2026-12-10')).toBe(75);
    expect(rendimientoDelDia(HABITOS, [], '2026-12-10')).toBe(0);
    expect(rendimientoDelDia(HABITOS, [], '2026-10-01')).toBeNull();
  });
});

describe('resumen de mindset (HU-70)', () => {
  it('con menos de 8 días con energía no hay relación ("Aún no hay datos suficientes")', () => {
    const registros = [1, 2, 3].map((dia) => registro('mente', `2026-12-1${dia}`, 'HECHO', { animo: 3, energia: dia }));
    expect(resumenMindset(HABITOS, registros, '2026-12-16').relacion).toBeNull();
  });

  it('con 8 días calcula la relación energía–rendimiento y los promedios de 7 días', () => {
    const registros: RegistroParaMindset[] = [];
    for (let dia = 1; dia <= 8; dia += 1) {
      const fecha = `2026-12-0${dia}`;
      const energia = dia % 2 === 0 ? 5 : 1;
      registros.push(registro('mente', fecha, 'HECHO', { animo: 4, energia }));
      registros.push(registro('gym', fecha, energia === 5 ? 'HECHO' : 'NO_HECHO'));
      registros.push(registro('leer', fecha, 'HECHO'));
    }
    const resumen = resumenMindset(HABITOS, registros, '2026-12-09');
    expect(resumen.relacion).toEqual({ r: 1, pares: 8, fuerza: 'FUERTE' });
    expect(resumen.promedios.animo).toBe(4);
    expect(resumen.promedios.horasDeSueno).toBeNull();
    expect(describirRelacion({ r: 1, pares: 8, fuerza: 'FUERTE' })).toBe('Relación clara: los días con más energía cumples más hábitos (r = 1, 8 días).');
  });

  it('hoy no cuenta para la relación', () => {
    const registros = Array.from({ length: 8 }, (_, indice) => registro('mente', `2026-12-${String(9 + indice).padStart(2, '0')}`, 'HECHO', { animo: 3, energia: (indice % 5) + 1 }));
    expect(resumenMindset(HABITOS, registros, '2026-12-16').relacion).toBeNull();
  });
});
