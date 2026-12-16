import { describe, expect, it } from 'vitest';
import vectores from '../../../../../../contracts/vectores-personalizado.json';
import type { CheckInDelTipo, DireccionKpi } from '../../domain/contrato.ts';
import { agregarValores, calcularCumplimiento, valorDeMetrica } from './calculos.ts';
import type { DatosPersonalizado } from './esquema.ts';
import { construirEsquemaDeDatos, esquemaMetricas, metricaNueva, metricaPrincipal, validarDatos, type FormaDeMetrica, type Metrica } from './metrica.ts';
import { tipoPersonalizado } from './tipo.ts';

const ID_A = '0b6c9a3e-6d1f-4b8e-9c2a-1f5e7d3a9b10';
const ID_B = '7f2e4c1a-3b5d-4e6f-8a9b-0c1d2e3f4a5b';

const rango = (valor: readonly number[] | null): readonly [number, number] | null =>
  valor && valor.length === 2 ? [valor[0] ?? 0, valor[1] ?? 0] : null;

describe('vectores-personalizado: agregado del periodo', () => {
  it.each(vectores.agregado)('$nombre', ({ forma, direccion, valores, esperado }) => {
    expect(agregarValores(forma as FormaDeMetrica, direccion as DireccionKpi, valores)).toBe(esperado);
  });
});

describe('vectores-personalizado: cumplimiento', () => {
  it.each(vectores.cumplimiento)('$nombre', ({ direccion, meta, rango: limites, valor, esperado }) => {
    expect(calcularCumplimiento(direccion as DireccionKpi, valor, meta, rango(limites))).toBe(esperado);
  });
});

const meditacion: Metrica = { ...metricaNueva(ID_A, true), nombre: 'Meditación', forma: 'DURACION', unidad: 'min', meta: 60 };
const animo: Metrica = { ...metricaNueva(ID_B, false), nombre: 'Ánimo', forma: 'LISTA', opciones: ['Bien', 'Regular'] };

const checkIn = (fecha: string, valores: DatosPersonalizado['valores'] | null): CheckInDelTipo<DatosPersonalizado> => ({
  fecha,
  estado: 'HECHO',
  energia: null,
  esfuerzo: null,
  datos: valores ? { valores } : null,
});

describe('métricas y KPI del tipo Personalizado (HU-15)', () => {
  it('la métrica principal es la marcada o la primera', () => {
    expect(metricaPrincipal([animo, meditacion])?.id).toBe(ID_A);
    expect(metricaPrincipal([{ ...animo, principal: false }])?.id).toBe(ID_B);
    expect(metricaPrincipal([])).toBeNull();
  });

  it('exige una sola principal, rango completo y 2 opciones en listas', () => {
    expect(esquemaMetricas.safeParse([meditacion, animo]).success).toBe(true);
    expect(esquemaMetricas.safeParse([{ ...meditacion, principal: false }]).success).toBe(false);
    expect(esquemaMetricas.safeParse([{ ...meditacion, direccion: 'RANGO' }]).success).toBe(false);
    expect(esquemaMetricas.safeParse([{ ...meditacion, direccion: 'RANGO', rango: [5, 1] }]).success).toBe(false);
    expect(esquemaMetricas.safeParse([{ ...animo, principal: true, opciones: ['Solo una'] }]).success).toBe(false);
  });

  it('valida cada valor contra la forma de su métrica', () => {
    expect(validarDatos([meditacion, animo], { valores: { [ID_A]: 20, [ID_B]: 'Bien' } })).toBeNull();
    expect(validarDatos([meditacion, animo], { valores: {} })).toBeNull();
    expect(validarDatos([meditacion], { valores: { [ID_A]: -5 } })).toBe('Meditación: no puede ser negativo');
    expect(validarDatos([animo], { valores: { [ID_B]: 'Feliz' } })).toBe('Ánimo: elige una opción de la lista');
    expect(construirEsquemaDeDatos([meditacion]).safeParse({ valores: { [ID_B]: 1 } }).success).toBe(false);
  });

  it('suma el periodo semanal de la métrica principal y da el KPI', () => {
    const checkIns = [
      checkIn('2026-12-05', { [ID_A]: 30 }), // fuera de la semana
      checkIn('2026-12-10', { [ID_A]: 15 }),
      checkIn('2026-12-14', null),
      checkIn('2026-12-15', { [ID_A]: 20, [ID_B]: 'Bien' }),
    ];
    expect(valorDeMetrica(checkIns, meditacion, '2026-12-15')).toBe(35);
    expect(
      tipoPersonalizado.calcularKpiPrincipal({ checkIns, config: { metricas: [animo, meditacion] }, hoy: '2026-12-15', metaSemanal: 3 }),
    ).toEqual({ nombre: 'Meditación', valor: 35, meta: 60, unidad: 'min', direccion: 'MAS', rango: null });
  });

  it('sin métricas no hay KPI y avisa tras 7 días sin registro', () => {
    const entrada = { checkIns: [checkIn('2026-12-01', null)], config: { metricas: [] }, hoy: '2026-12-15', metaSemanal: null };
    expect(tipoPersonalizado.calcularKpiPrincipal(entrada).valor).toBeNull();
    expect(tipoPersonalizado.reglasDeAlerta[0]?.evaluar(entrada)).toBe('Llevas 14 días sin registrar este hábito');
    expect(tipoPersonalizado.reglasDeAlerta[0]?.evaluar({ ...entrada, checkIns: [] })).toBeNull();
  });
});
