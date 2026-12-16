import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { CLAVES_DE_TIPO, RELEASES } from './claves.ts';
import { ESTADOS_DE_CHECK_IN, NIVELES_DE_CHECK_IN, evaluarAlertas, type TipoDeSeguimiento } from './contrato.ts';
import { crearRegistro, registroDeTipos } from './registro.ts';

interface DatosDePrueba {
  readonly minutos: number;
}
interface ConfigDePrueba {
  readonly metaMinutos: number;
}

// Módulo mínimo que cumple el contrato, con datos y config propios (no unknown).
const tipoDePrueba: TipoDeSeguimiento<DatosDePrueba, ConfigDePrueba> = {
  clave: 'LECTURA',
  nombre: 'Lectura',
  release: RELEASES.R1B,
  esquemaDatos: z.object({ minutos: z.number().int().min(0) }),
  esquemaConfig: z.object({ metaMinutos: z.number().int().min(1) }),
  calcularKpiPrincipal: ({ checkIns, config }) => ({
    nombre: 'Minutos',
    valor: checkIns.reduce((total, checkIn) => total + (checkIn.datos?.minutos ?? 0), 0),
    meta: config.metaMinutos,
    unidad: 'min',
    direccion: 'MAS',
    rango: null,
  }),
  preguntasDeReflexion: [
    { texto: 'Resume en 2 frases sin mirar', nivel: NIVELES_DE_CHECK_IN.ESTANDAR },
    { texto: '¿Qué te lo impidió?', nivel: NIVELES_DE_CHECK_IN.RAPIDO, aplica: ({ estado }) => estado === ESTADOS_DE_CHECK_IN.NO_HECHO },
  ],
  reglasDeAlerta: [
    { clave: 'sin-registros', prioridad: 1, evaluar: ({ checkIns }) => (checkIns.length === 0 ? 'Sin lecturas' : null) },
    { clave: 'meta-alta', prioridad: 5, evaluar: ({ config }) => (config.metaMinutos > 60 ? 'Meta muy alta' : null) },
  ],
  manualDelAgente: 'Lectura: minutos por sesión.',
};

describe('registro de tipos', () => {
  it('lista todas las claves del catálogo, en orden, con lo que pide HU-17', () => {
    const lista = crearRegistro([]).listar();
    expect(lista.map((estado) => estado.clave)).toEqual([...CLAVES_DE_TIPO]);
    for (const estado of lista) {
      expect(estado.queRegistra && estado.queCalcula && estado.kpiPrincipal).toBeTruthy();
      expect(estado.preguntas.length).toBeGreaterThan(0);
    }
  });

  it('con R1a, R1b y R1c abiertos se eligen Fuerza, Lectura, Personalizado, Proyecto, Habilidad y Bienestar; el resto es "Pronto" (spec 003, criterio 4)', () => {
    const disponibles = registroDeTipos.listar().filter((estado) => estado.disponible);
    expect(disponibles.map((estado) => estado.clave)).toEqual(['FUERZA', 'LECTURA', 'PERSONALIZADO', 'PROYECTO', 'HABILIDAD', 'BIENESTAR']);
  });

  it('Fuerza trae la meta de 3 sesiones por semana (HU-07)', () => {
    expect(registroDeTipos.obtenerTipo('FUERZA').metaPorDefecto).toEqual({
      descripcion: 'Sesiones por semana',
      valor: 3,
      unidad: 'sesiones',
    });
  });

  it('Lectura y Bienestar tienen módulo (R1b)', () => {
    expect(registroDeTipos.obtenerTipo('LECTURA').modulo?.clave).toBe('LECTURA');
    expect(registroDeTipos.obtenerTipo('BIENESTAR').modulo?.clave).toBe('BIENESTAR');
    expect(registroDeTipos.obtenerTipo('HABILIDAD').modulo?.clave).toBe('HABILIDAD');
  });

  it('expone el módulo de cálculos cuando existe', () => {
    const registro = crearRegistro([tipoDePrueba], () => true);
    expect(registro.obtenerTipo('LECTURA').modulo?.nombre).toBe('Lectura');
    expect(registro.obtenerTipo('FUERZA').modulo).toBeNull();
    expect(registroDeTipos.obtenerTipo('FUERZA').modulo?.clave).toBe('FUERZA');
    expect(registroDeTipos.obtenerTipo('PERSONALIZADO').modulo?.clave).toBe('PERSONALIZADO');
    expect(registro.obtenerTipo('FINANZAS').disponible).toBe(true);
  });

  it('rechaza dos módulos con la misma clave', () => {
    expect(() => crearRegistro([tipoDePrueba, tipoDePrueba])).toThrow();
  });
});

describe('contrato TipoDeSeguimiento', () => {
  const entrada = {
    checkIns: [{ fecha: '2026-12-15', estado: ESTADOS_DE_CHECK_IN.HECHO, energia: 4, esfuerzo: null, datos: { minutos: 20 } }],
    config: { metaMinutos: 90 },
    hoy: '2026-12-15',
    metaSemanal: null,
  } as const;

  it('el esquema valida check_in.datos', () => {
    expect(tipoDePrueba.esquemaDatos.safeParse({ minutos: 15 }).success).toBe(true);
    expect(tipoDePrueba.esquemaDatos.safeParse({ minutos: -1 }).success).toBe(false);
  });

  it('calcula el KPI principal con valor, meta y unidad', () => {
    expect(tipoDePrueba.calcularKpiPrincipal(entrada)).toEqual({ nombre: 'Minutos', valor: 20, meta: 90, unidad: 'min', direccion: 'MAS', rango: null });
  });

  it('las preguntas condicionales solo aplican cuando se cumple su condición', () => {
    const condicional = tipoDePrueba.preguntasDeReflexion.find((pregunta) => pregunta.aplica);
    expect(condicional?.aplica?.({ estado: ESTADOS_DE_CHECK_IN.NO_HECHO, energia: null })).toBe(true);
    expect(condicional?.aplica?.({ estado: ESTADOS_DE_CHECK_IN.HECHO, energia: 3 })).toBe(false);
  });

  it('evaluarAlertas devuelve solo las que se disparan, de mayor a menor prioridad (P-12)', () => {
    expect(evaluarAlertas(tipoDePrueba.reglasDeAlerta, entrada)).toEqual([{ mensaje: 'Meta muy alta', prioridad: 5 }]);
    expect(evaluarAlertas(tipoDePrueba.reglasDeAlerta, { ...entrada, checkIns: [] })).toEqual([
      { mensaje: 'Meta muy alta', prioridad: 5 },
      { mensaje: 'Sin lecturas', prioridad: 1 },
    ]);
  });
});
