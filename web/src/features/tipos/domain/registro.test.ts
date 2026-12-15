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
    valor: checkIns.reduce((total, checkIn) => total + checkIn.datos.minutos, 0),
    meta: config.metaMinutos,
    unidad: 'min',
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
  it('lista todas las claves del catálogo, en orden, con nombre y release', () => {
    const lista = crearRegistro([]).listar();
    expect(lista.map((estado) => estado.clave)).toEqual([...CLAVES_DE_TIPO]);
    expect(lista.every((estado) => estado.nombre.length > 0 && estado.release.length > 0)).toBe(true);
  });

  it('un tipo implementado aparece disponible y los demás como "Pronto"', () => {
    const registro = crearRegistro([tipoDePrueba]);
    const lectura = registro.obtenerTipo('LECTURA');
    expect(lectura.disponible).toBe(true);
    if (lectura.disponible) expect(lectura.tipo.nombre).toBe('Lectura');
    expect(registro.obtenerTipo('FUERZA')).toEqual({ clave: 'FUERZA', nombre: 'Fuerza', release: 'R1a', disponible: false });
  });

  it('rechaza dos módulos con la misma clave', () => {
    expect(() => crearRegistro([tipoDePrueba, tipoDePrueba])).toThrow();
  });

  it('hoy ningún tipo está completo: todos se muestran como "Pronto"', () => {
    expect(registroDeTipos.listar().every((estado) => !estado.disponible)).toBe(true);
  });
});

describe('contrato TipoDeSeguimiento', () => {
  const entrada = {
    checkIns: [{ fecha: '2026-12-15', estado: ESTADOS_DE_CHECK_IN.HECHO, energia: 4, esfuerzo: null, datos: { minutos: 20 } }],
    config: { metaMinutos: 90 },
  } as const;

  it('el esquema valida check_in.datos', () => {
    expect(tipoDePrueba.esquemaDatos.safeParse({ minutos: 15 }).success).toBe(true);
    expect(tipoDePrueba.esquemaDatos.safeParse({ minutos: -1 }).success).toBe(false);
  });

  it('calcula el KPI principal con valor, meta y unidad', () => {
    expect(tipoDePrueba.calcularKpiPrincipal(entrada)).toEqual({ valor: 20, meta: 90, unidad: 'min' });
  });

  it('las preguntas condicionales solo aplican cuando se cumple su condición', () => {
    const condicional = tipoDePrueba.preguntasDeReflexion.find((pregunta) => pregunta.aplica);
    expect(condicional?.aplica?.({ estado: ESTADOS_DE_CHECK_IN.NO_HECHO, energia: null })).toBe(true);
    expect(condicional?.aplica?.({ estado: ESTADOS_DE_CHECK_IN.HECHO, energia: 3 })).toBe(false);
  });

  it('evaluarAlertas devuelve solo las que se disparan, de mayor a menor prioridad (P-12)', () => {
    expect(evaluarAlertas(tipoDePrueba.reglasDeAlerta, entrada)).toEqual([{ mensaje: 'Meta muy alta', prioridad: 5 }]);
    expect(evaluarAlertas(tipoDePrueba.reglasDeAlerta, { checkIns: [], config: { metaMinutos: 90 } })).toEqual([
      { mensaje: 'Meta muy alta', prioridad: 5 },
      { mensaje: 'Sin lecturas', prioridad: 1 },
    ]);
  });
});
