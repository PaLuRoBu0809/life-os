import { describe, expect, it } from 'vitest';
import vectoresAlertas from '../../../../../contracts/vectores-alertas.json';
import vectoresKpis from '../../../../../contracts/vectores-kpis.json';
import type { DireccionKpi } from '@/features/tipos';
import { alertasDeHabitos, elegirAlerta, type AlertaCandidata } from './alertas.ts';
import { calcularProgreso, calcularTendencia, kpisDeHoy, MAXIMO_KPIS, type CheckInDeHoy, type HabitoDeHoy } from './kpis.ts';
import { diasDeLaSemana, kpisDeLaSemana, mapaDeCalor } from './semana.ts';

const rango = (valor: readonly number[] | undefined): readonly [number, number] | null =>
  valor && valor.length === 2 ? [valor[0] ?? 0, valor[1] ?? 0] : null;

describe('vectores-kpis: tendencia y progreso (HU-06)', () => {
  it.each(vectoresKpis.tendencia)('$nombre', (caso) => {
    expect(calcularTendencia(caso.direccion as DireccionKpi, caso.anterior, caso.actual, rango('rango' in caso ? caso.rango : undefined))).toEqual(caso.esperado);
  });

  it.each(vectoresKpis.progreso)('progreso $valor de $meta', ({ valor, meta, esperado }) => {
    expect(calcularProgreso(valor, meta)).toBe(esperado);
  });

  it('casos sin vector: bajar en "más" es atención, bajar en "menos" es bien, fuera de rango es atención', () => {
    expect(calcularTendencia('MAS', 10, 5).color).toBe('ATENCION');
    expect(calcularTendencia('MENOS', 10, 5)).toEqual({ tendencia: 'BAJA', color: 'BIEN', deltaPct: -50 });
    expect(calcularTendencia('RANGO', 70, 75, [70, 72]).tendencia).toBe('FUERA_DE_RANGO');
    expect(calcularTendencia('MAS', 0, 3)).toEqual({ tendencia: 'SUBE', color: 'BIEN', deltaPct: null });
    expect(calcularProgreso(5, null)).toBeNull();
  });
});

describe('vectores-alertas: una sola alerta (P-12)', () => {
  it.each(vectoresAlertas.casos)('$nombre', ({ alertas, esperado }) => {
    expect(elegirAlerta(alertas as AlertaCandidata[])?.mensaje ?? null).toBe(esperado);
  });
});

const habito = (id: string, cambios: Partial<HabitoDeHoy> = {}): HabitoDeHoy => ({
  id,
  areaId: 'salud',
  tipo: 'FUERZA',
  frase: `Hábito ${id}`,
  dias: [1, 3, 5],
  hora: null,
  creadoEn: '2026-01-01',
  metaSemanal: 3,
  config: {},
  ...cambios,
});
const registro = (habitoId: string, fecha: string, estado: CheckInDeHoy['estado'] = 'HECHO'): CheckInDeHoy => ({
  habitoId,
  fecha,
  estado,
  energia: null,
  esfuerzo: null,
  datos: {},
});

describe('KPIs de Hoy (P-11)', () => {
  it('máximo 5, ordenados por check-ins en 28 días, con tendencia frente a la semana anterior', () => {
    const habitos = Array.from({ length: 7 }, (_, indice) => habito(`h${indice}`));
    const checkIns = [
      registro('h6', '2026-12-14'),
      registro('h6', '2026-12-15'),
      registro('h6', '2026-12-07'),
      registro('h3', '2026-12-15'),
    ];
    const kpis = kpisDeHoy(habitos, checkIns, '2026-12-15');
    expect(kpis).toHaveLength(MAXIMO_KPIS);
    expect(kpis.map((kpi) => kpi.habitoId)).toEqual(['h6', 'h3', 'h0', 'h1', 'h2']);
    expect(kpis[0]).toMatchObject({ nombre: 'Sesiones de gimnasio', valor: 2, meta: 3, progreso: 67, tendencia: { tendencia: 'SUBE', color: 'BIEN' } });
  });

  it('un tipo sin módulo usa días cumplidos de la semana', () => {
    const [kpi] = kpisDeHoy([habito('l', { tipo: 'LECTURA' })], [registro('l', '2026-12-15')], '2026-12-15');
    expect(kpi).toMatchObject({ valor: 1, meta: 3 });
  });

  it('la alerta del día sale de las reglas de los tipos', () => {
    const alertas = alertasDeHabitos([habito('g')], [registro('g', '2026-12-01')], '2026-12-15');
    expect(elegirAlerta(alertas)?.mensaje).toContain('14 días sin entrenar');
  });
});

describe('vista Semana (HU-43, P-14)', () => {
  // Miércoles 2026-12-16: semana del lunes 14 al domingo 20.
  const hoy = '2026-12-16';

  it('mapa de calor: verde, verde claro, coral, gris y pendiente', () => {
    expect(diasDeLaSemana(hoy)[0]).toBe('2026-12-14');
    const habitos = [habito('a', { dias: [1, 2, 3] }), habito('b', { areaId: 'mente', dias: [1, 2] })];
    const checkIns = [registro('a', '2026-12-14'), registro('a', '2026-12-15', 'PARCIAL'), registro('b', '2026-12-14', 'NO_HECHO')];
    expect(mapaDeCalor(['salud', 'mente'], habitos, checkIns, hoy)).toEqual([
      { areaId: 'salud', celdas: ['HECHO', 'PARCIAL', 'PENDIENTE', 'PENDIENTE', 'PENDIENTE', 'PENDIENTE', 'PENDIENTE'] },
      { areaId: 'mente', celdas: ['FALLO', 'FALLO', 'NO_TOCA', 'PENDIENTE', 'PENDIENTE', 'PENDIENTE', 'PENDIENTE'] },
    ]);
  });

  it('KPIs semanales: % cumplido y sesiones contra meta', () => {
    const habitos = [habito('a', { dias: [1, 2, 3] })];
    const kpis = kpisDeLaSemana(habitos, [registro('a', '2026-12-14'), registro('a', '2026-12-15', 'PARCIAL')], hoy);
    expect(kpis).toEqual({ porcentajeCumplido: 75, sesiones: 2, metaDeSesiones: 3 });
  });
});
