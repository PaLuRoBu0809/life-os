import { describe, expect, it } from 'vitest';
import vectores from '../../../../../../contracts/vectores-lectura.json';
import { ESTADOS_DE_CHECK_IN, evaluarAlertas, type CheckInDelTipo, type EstadoCheckIn } from '../../domain/contrato.ts';
import { ideasPorCapitulo, librosEstancados, paginaActual, paginaAnterior, porcentajeLeido, validarPaginaFinal } from './calculos.ts';
import type { SesionDeLibro } from './libro.ts';
import { esquemaDatosLectura, tipoLectura, type DatosLectura } from './tipo.ts';

const LIBRO_A = '00000000-0000-4000-8000-00000000000a';

const checkIn = (fecha: string, estado: EstadoCheckIn, datos: Partial<DatosLectura> | null = {}): CheckInDelTipo<DatosLectura> => ({
  fecha,
  estado,
  energia: null,
  esfuerzo: null,
  datos: datos === null ? null : { libroId: LIBRO_A, minutos: 20, paginaFinal: 10, libroTerminado: false, citas: [], ...datos },
});

const sesion = (fecha: string, paginaFinal: number, ideaClave: string | null = null): SesionDeLibro => ({
  checkInId: fecha,
  fecha,
  minutos: 20,
  paginaFinal,
  capitulo: null,
  ideaClave,
  comoLoAplico: null,
  citas: [],
});

describe('porcentajeLeido (vectores-lectura.json)', () => {
  it.each(vectores.porcentaje)('$nombre', ({ paginaActual: actual, paginasTotal, esperado }) => {
    expect(porcentajeLeido(actual, paginasTotal)).toBe(esperado);
  });
});

describe('validarPaginaFinal (vectores-lectura.json)', () => {
  it.each(vectores.validacion)('$nombre', ({ paginaFinal, anterior, paginasTotal, valida }) => {
    expect(validarPaginaFinal(paginaFinal, anterior, paginasTotal) === null).toBe(valida);
  });

  it('el mensaje dice cuál era la página anterior', () => {
    expect(validarPaginaFinal(60, 80, 320)).toBe('La página final no puede ser menor que la anterior (80)');
  });
});

describe('librosEstancados (vectores-lectura.json)', () => {
  it.each(vectores.estancados)('$nombre', ({ hoy, checkIns, esperado }) => {
    const entrada = checkIns.map((actual) => ({
      fecha: actual.fecha,
      estado: actual.estado as EstadoCheckIn,
      energia: null,
      esfuerzo: null,
      datos: { libroId: actual.libroId, minutos: 10, paginaFinal: 1, libroTerminado: actual.libroTerminado, citas: [] },
    }));
    expect(librosEstancados(entrada, hoy)).toEqual(esperado);
  });
});

describe('página actual y anterior', () => {
  const sesiones = [sesion('2026-12-10', 40), sesion('2026-12-12', 80), sesion('2026-12-16', 95)];

  it('la actual es la de la sesión más reciente', () => {
    expect(paginaActual(sesiones)).toBe(95);
    expect(paginaActual([])).toBe(0);
  });

  it('la anterior ignora la sesión del día que se edita', () => {
    expect(paginaAnterior(sesiones, '2026-12-16')).toBe(80);
    expect(paginaAnterior(sesiones, '2026-12-10')).toBe(0);
  });
});

describe('ideas por capítulo (HU-69)', () => {
  it('aparecen en orden de lectura y solo las que tienen idea clave', () => {
    const ideas = ideasPorCapitulo({ sesiones: [sesion('2026-12-12', 80, 'Sistemas'), sesion('2026-12-11', 60), sesion('2026-12-10', 40, 'Identidad')] });
    expect(ideas.map((idea) => idea.ideaClave)).toEqual(['Identidad', 'Sistemas']);
  });
});

describe('tipo Lectura', () => {
  it('valida los datos del check-in y exige libro', () => {
    expect(esquemaDatosLectura.safeParse({ libroId: LIBRO_A, minutos: 25, paginaFinal: 80 }).success).toBe(true);
    expect(esquemaDatosLectura.safeParse({ minutos: 25, paginaFinal: 80 }).success).toBe(false);
    expect(esquemaDatosLectura.safeParse({ libroId: LIBRO_A, minutos: -1, paginaFinal: 80 }).success).toBe(false);
  });

  it('KPI: días leídos en la semana contra la meta (HU-31)', () => {
    const checkIns = [checkIn('2026-12-08', ESTADOS_DE_CHECK_IN.HECHO), checkIn('2026-12-10', ESTADOS_DE_CHECK_IN.HECHO), checkIn('2026-12-14', ESTADOS_DE_CHECK_IN.PARCIAL), checkIn('2026-12-15', ESTADOS_DE_CHECK_IN.NO_HECHO)];
    expect(tipoLectura.calcularKpiPrincipal({ checkIns, config: {}, hoy: '2026-12-16', metaSemanal: 5 })).toEqual({
      nombre: 'Días leídos',
      valor: 2,
      meta: 5,
      unidad: 'días',
      direccion: 'MAS',
      rango: null,
    });
  });

  it('alerta con 3 días sin leer, no con 2', () => {
    const entrada = (fecha: string) => ({ checkIns: [checkIn(fecha, ESTADOS_DE_CHECK_IN.HECHO)], config: {}, hoy: '2026-12-16', metaSemanal: 5 });
    expect(evaluarAlertas(tipoLectura.reglasDeAlerta, entrada('2026-12-13')).map((alerta) => alerta.mensaje)).toEqual(['Llevas 3 días sin leer. Diez minutos hoy ya cuentan.']);
    expect(evaluarAlertas(tipoLectura.reglasDeAlerta, entrada('2026-12-14'))).toEqual([]);
  });

  it('el libro estancado tiene menos prioridad que los días sin leer', () => {
    const alertas = evaluarAlertas(tipoLectura.reglasDeAlerta, { checkIns: [checkIn('2026-12-01', ESTADOS_DE_CHECK_IN.HECHO)], config: {}, hoy: '2026-12-16', metaSemanal: 5 });
    expect(alertas.map((alerta) => alerta.prioridad)).toEqual([2, 1]);
  });
});
