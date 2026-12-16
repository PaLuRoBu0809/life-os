import { describe, expect, it } from 'vitest';
import vectores from '../../../../../../contracts/vectores-proyecto.json';
import { ESTADOS_DE_CHECK_IN, evaluarAlertas, type CheckInDelTipo } from '../../domain/contrato.ts';
import { actualizarResultado, esquemaNuevoOkr, MENSAJE_RESULTADOS, porcentajeDeOkr, porcentajeDeResultado, trimestreDe, valorEn, type MedicionResultado } from './okr.ts';
import { bloqueosAbiertos, ultimoSiguientePaso, type RegistroDeConstruccion } from './proyecto.ts';
import {
  colorDe,
  historialDeIndicador,
  revisaLaEstrategia,
  semanaEnRojo,
  semanasHasta,
  sugiereSubirMeta,
  valorDeLaSemana,
  type CheckInDeConstruccion,
  type FuenteDeIndicador,
  type Indicador,
} from './scorecard.ts';
import { tipoProyecto, type AcercaMeta, type DatosProyecto } from './tipo.ts';

const PROYECTO = '00000000-0000-4000-8000-0000000000aa';
const medicion = (inicial: number, meta: number, actual: number, historial: MedicionResultado['historial'] = []): MedicionResultado => ({ tipo: 'RESULTADO_CLAVE', inicial, meta, actual, unidad: '', historial });

describe('OKR (vectores-proyecto.json)', () => {
  it.each(vectores.resultado)('$nombre', ({ inicial, meta, actual, esperado }) => {
    expect(porcentajeDeResultado({ inicial, meta, actual })).toBe(esperado);
  });

  it.each(vectores.okr)('$nombre', ({ resultados, esperado }) => {
    expect(porcentajeDeOkr(resultados.map(([inicial = 0, meta = 0, actual = 0]) => ({ medicion: medicion(inicial, meta, actual) })))).toBe(esperado);
  });

  it.each(vectores.trimestre)('trimestre de $fecha', ({ fecha, inicio, fin }) => {
    expect(trimestreDe(fecha)).toEqual({ inicio, fin });
  });

  it('HU-63: con 1 o 5 resultados clave dice "Usa de 2 a 4 resultados clave"', () => {
    const resultado = { resultado: 'KR', inicial: 0, meta: 1, unidad: '' };
    const okr = (cuantos: number) => esquemaNuevoOkr.safeParse({ objetivo: 'Life OS diario', resultados: Array.from({ length: cuantos }, () => resultado) });
    expect(okr(1).error?.issues[0]?.message).toBe(MENSAJE_RESULTADOS);
    expect(okr(5).error?.issues[0]?.message).toBe(MENSAJE_RESULTADOS);
    expect(okr(3).success).toBe(true);
  });

  it('actualizar guarda un punto por día y valorEn lo lee', () => {
    const primera = actualizarResultado(medicion(0, 10, 0), 3, '2026-12-01');
    const segunda = actualizarResultado(actualizarResultado(primera, 4, '2026-12-08'), 5, '2026-12-08');
    expect(segunda.historial).toEqual([
      { fecha: '2026-12-01', actual: 3 },
      { fecha: '2026-12-08', actual: 5 },
    ]);
    expect(valorEn(segunda, '2026-11-30')).toBe(0);
    expect(valorEn(segunda, '2026-12-05')).toBe(3);
  });
});

const indicador = (fuente: FuenteDeIndicador, meta: number, manuales: ReadonlyMap<string, number> = new Map()): Indicador => ({ id: 'i', proyectoId: PROYECTO, nombre: 'Horas', fuente, meta, direccion: 'MAS', manuales });

describe('Scorecard (vectores-proyecto.json)', () => {
  it.each(vectores.indicador)('$nombre', ({ fuente, meta, direccion, semana, checkIns, valor, color }) => {
    const entrada: CheckInDeConstruccion[] = checkIns.map((checkIn) => ({ ...checkIn, acercaMeta: checkIn.acercaMeta as AcercaMeta | null }));
    const calculado = valorDeLaSemana({ fuente: fuente as FuenteDeIndicador, manuales: new Map() }, entrada, semana);
    expect(calculado).toBe(valor);
    expect(colorDe(calculado, meta, direccion as 'MAS' | 'MENOS')).toBe(color);
  });

  it('manual sin anotar no tiene color', () => {
    expect(valorDeLaSemana(indicador('MANUAL', 3), [], '2026-12-07')).toBeNull();
    expect(colorDe(null, 3, 'MAS')).toBe('SIN_DATO');
  });

  it('13 semanas que terminan en la actual', () => {
    const semanas = semanasHasta('2026-12-16');
    expect(semanas).toHaveLength(13);
    expect(semanas.at(-1)).toBe('2026-12-14');
    expect(semanas[0]).toBe('2026-09-21');
  });

  it('8 semanas cerradas en verde sugieren subir la meta; la actual no cuenta', () => {
    const manuales = new Map(semanasHasta('2026-12-16').slice(-9, -1).map((semana) => [semana, 5] as const));
    expect(sugiereSubirMeta(historialDeIndicador(indicador('MANUAL', 3, manuales), [], '2026-12-16'))).toBe(true);
    const sieteVerdes = new Map([...manuales].slice(1));
    expect(sugiereSubirMeta(historialDeIndicador(indicador('MANUAL', 3, sieteVerdes), [], '2026-12-16'))).toBe(false);
  });

  it('la última semana cerrada en rojo pasa a problemas', () => {
    const manuales = new Map([['2026-12-07', 1]]);
    expect(semanaEnRojo(historialDeIndicador(indicador('MANUAL', 3, manuales), [], '2026-12-16'))).toBe('2026-12-07');
  });

  it('HU-64: 4 semanas en verde y el resultado clave quieto → revisa la estrategia', () => {
    const manuales = new Map(semanasHasta('2026-12-16').slice(-5, -1).map((semana) => [semana, 5] as const));
    const historial = historialDeIndicador(indicador('MANUAL', 3, manuales), [], '2026-12-16');
    const quieto = { medicion: medicion(0, 10, 2, [{ fecha: '2026-11-01', actual: 2 }]) };
    const seMueve = { medicion: medicion(0, 10, 4, [{ fecha: '2026-11-01', actual: 2 }, { fecha: '2026-12-10', actual: 4 }]) };
    expect(revisaLaEstrategia([historial], [quieto], '2026-12-16')).toBe(true);
    expect(revisaLaEstrategia([historial], [seMueve], '2026-12-16')).toBe(false);
  });
});

describe('check-in de construcción (HU-62)', () => {
  const registro = (fecha: string, cambios: Partial<RegistroDeConstruccion>): RegistroDeConstruccion => ({
    checkInId: fecha,
    fecha,
    avance: null,
    aprendido: null,
    bloqueos: null,
    siguientePaso: null,
    horasProfundas: 1,
    acercaMeta: null,
    porQue: null,
    ...cambios,
  });

  it('arriba: el último siguiente paso y los bloqueos abiertos', () => {
    const registros = [registro('2026-12-14', { siguientePaso: 'Probar RLS', bloqueos: 'Docker' }), registro('2026-12-15', { siguientePaso: null, bloqueos: 'Sin internet' })];
    expect(ultimoSiguientePaso(registros)?.siguientePaso).toBe('Probar RLS');
    expect(bloqueosAbiertos(registros)).toBe('Sin internet');
    expect(bloqueosAbiertos([...registros, registro('2026-12-16', {})])).toBeNull();
  });

  const checkIn = (fecha: string, datos: Partial<DatosProyecto>): CheckInDelTipo<DatosProyecto> => ({
    fecha,
    estado: ESTADOS_DE_CHECK_IN.HECHO,
    energia: null,
    esfuerzo: null,
    datos: { proyectoId: PROYECTO, horasProfundas: 2, ...datos },
  });

  it('KPI: horas profundas de la semana', () => {
    const kpi = tipoProyecto.calcularKpiPrincipal({ checkIns: [checkIn('2026-12-08', { horasProfundas: 9 }), checkIn('2026-12-14', { horasProfundas: 2.5 }), checkIn('2026-12-16', { horasProfundas: 1 })], config: {}, hoy: '2026-12-16', metaSemanal: 8 });
    expect(kpi).toMatchObject({ nombre: 'Horas profundas', valor: 3.5, meta: 8, unidad: 'h' });
  });

  it('alertas: tres "no me acerca" seguidos y más de 5 días sin check-in', () => {
    const noAcerca = [checkIn('2026-12-14', { acercaMeta: 'NO' }), checkIn('2026-12-15', { acercaMeta: 'NO' }), checkIn('2026-12-16', { acercaMeta: 'NO' })];
    expect(evaluarAlertas(tipoProyecto.reglasDeAlerta, { checkIns: noAcerca, config: {}, hoy: '2026-12-16', metaSemanal: 8 }).map((alerta) => alerta.prioridad)).toEqual([3]);
    expect(evaluarAlertas(tipoProyecto.reglasDeAlerta, { checkIns: [checkIn('2026-12-10', {})], config: {}, hoy: '2026-12-16', metaSemanal: 8 }).map((alerta) => alerta.prioridad)).toEqual([2]);
  });
});
