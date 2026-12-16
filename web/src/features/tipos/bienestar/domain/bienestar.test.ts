import { describe, expect, it } from 'vitest';
import vectores from '../../../../../../contracts/vectores-bienestar.json';
import { ESTADOS_DE_CHECK_IN, evaluarAlertas, type CheckInDelTipo } from '../../domain/contrato.ts';
import { calcularRelacion, promedio } from './calculos.ts';
import { esquemaDatosBienestar, tipoBienestar, type DatosBienestar } from './tipo.ts';

const checkIn = (fecha: string, datos: DatosBienestar | null): CheckInDelTipo<DatosBienestar> => ({ fecha, estado: ESTADOS_DE_CHECK_IN.HECHO, energia: null, esfuerzo: null, datos });

describe('promedio (vectores-bienestar.json)', () => {
  it.each(vectores.promedio)('$nombre', ({ valores, esperado }) => {
    expect(promedio(valores)).toBe(esperado);
  });
});

describe('calcularRelacion (vectores-bienestar.json)', () => {
  it.each(vectores.relacion)('$nombre', ({ pares, esperado }) => {
    expect(calcularRelacion(pares.map(([x, y]) => [x ?? 0, y ?? 0] as const))).toEqual(esperado);
  });
});

describe('tipo Bienestar (HU-70)', () => {
  it('solo el ánimo es obligatorio', () => {
    expect(esquemaDatosBienestar.safeParse({ animo: 4 }).success).toBe(true);
    expect(esquemaDatosBienestar.safeParse({ energia: 4 }).success).toBe(false);
    expect(esquemaDatosBienestar.safeParse({ animo: 6 }).success).toBe(false);
  });

  it('KPI: ánimo promedio de los últimos 7 días (P-30)', () => {
    const checkIns = [checkIn('2026-12-01', { animo: 1 }), checkIn('2026-12-12', { animo: 3 }), checkIn('2026-12-15', { animo: 4 }), checkIn('2026-12-16', null)];
    expect(tipoBienestar.calcularKpiPrincipal({ checkIns, config: {}, hoy: '2026-12-16', metaSemanal: 7 })).toMatchObject({ nombre: 'Ánimo promedio', valor: 3.5, meta: 5 });
  });

  it('alerta con tres noches seguidas de menos de 6 horas', () => {
    const entrada = (horas: readonly number[]) => ({
      checkIns: horas.map((horasDeSueno, indice) => checkIn(`2026-12-1${indice}`, { animo: 3, horasDeSueno })),
      config: {},
      hoy: '2026-12-16',
      metaSemanal: 7,
    });
    expect(evaluarAlertas(tipoBienestar.reglasDeAlerta, entrada([7, 5, 5.5, 4]))).toHaveLength(1);
    expect(evaluarAlertas(tipoBienestar.reglasDeAlerta, entrada([5, 5, 7, 4]))).toEqual([]);
  });
});
