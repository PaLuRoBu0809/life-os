import { describe, expect, it } from 'vitest';
import vectores from '../../../../../../contracts/vectores-habilidades.json';
import { ESTADOS_DE_CHECK_IN, evaluarAlertas, type CheckInDelTipo } from '../../domain/contrato.ts';
import { ERRORES_DE_CONEXION, esquemaNuevaHabilidad, nivelesDelGrafo, tiempoEnRoadmap, validarConexion } from './habilidad.ts';
import { calcularRetencion } from './retencion.ts';
import { esquemaDatosHabilidad, tipoHabilidad, type DatosHabilidad } from './tipo.ts';

const HABILIDAD = '00000000-0000-4000-8000-0000000000bb';
const aRelaciones = (pares: readonly (readonly string[])[]) => pares.map(([origenId = '', destinoId = '']) => ({ origenId, destinoId }));

describe('Retención (vectores-habilidades.json)', () => {
  it.each(vectores.retencion)('$nombre', ({ hoy, repasos, porcentaje, color }) => {
    const retencion = calcularRetencion(
      repasos.map(([fecha, acierto]) => ({ fecha: String(fecha), acierto: acierto === true })),
      hoy,
    );
    expect(retencion.porcentaje).toBe(porcentaje);
    expect(retencion.color).toBe(color);
  });
});

describe('% dentro del roadmap (vectores-habilidades.json)', () => {
  it.each(vectores.roadmap)('$nombre', ({ desde, hasta, sesiones, minutos, minutosEnRoadmap, porcentaje }) => {
    expect(tiempoEnRoadmap(sesiones, desde, hasta)).toEqual({ minutos, minutosEnRoadmap, porcentaje });
  });
});

describe('Conexiones del grafo (vectores-habilidades.json)', () => {
  it.each(vectores.conexion)('$nombre', ({ relaciones, origen, destino, error }) => {
    expect(validarConexion(aRelaciones(relaciones), origen, destino)).toBe(error === null ? null : ERRORES_DE_CONEXION[error as keyof typeof ERRORES_DE_CONEXION]);
  });

  it.each(vectores.niveles)('niveles: $nombre', ({ habilidades, relaciones, niveles }) => {
    const resultado = nivelesDelGrafo(
      habilidades.map((nombre) => ({ id: nombre, nombre })),
      aRelaciones(relaciones),
    );
    expect(resultado.map((nivel) => nivel.map((habilidad) => habilidad.nombre))).toEqual(niveles);
  });

  it('un ciclo que llegó de algún modo no cuelga el cálculo', () => {
    const resultado = nivelesDelGrafo(
      [
        { id: 'A', nombre: 'A' },
        { id: 'B', nombre: 'B' },
      ],
      aRelaciones([
        ['A', 'B'],
        ['B', 'A'],
      ]),
    );
    expect(resultado.flat()).toHaveLength(2);
  });
});

describe('Registro de aprendizaje (HU-65)', () => {
  const valido = { habilidadId: HABILIDAD, minutos: 45, dificultad: 3, esRepaso: false };

  it('acepta el registro completo', () => {
    expect(esquemaDatosHabilidad.safeParse({ ...valido, aprendido: 'Agentes con herramientas', fuente: 'CURSO', funciona: 'SI' }).success).toBe(true);
  });

  it.each([
    ['minutos negativos', { minutos: -5 }, 'Los minutos no pueden ser negativos'],
    ['dificultad 0', { dificultad: 0 }, 'La dificultad va de 1 a 5'],
    ['dificultad 6', { dificultad: 6 }, 'La dificultad va de 1 a 5'],
  ])('rechaza %s con un error claro', (_caso, cambio, mensaje) => {
    const resultado = esquemaDatosHabilidad.safeParse({ ...valido, ...cambio });
    expect(resultado.success).toBe(false);
    expect(resultado.error?.issues[0]?.message).toBe(mensaje);
  });

  it('una habilidad nueva necesita nombre', () => {
    expect(esquemaNuevaHabilidad.safeParse({ nombre: '  ', nivelPercibido: 1, enRoadmap: true }).error?.issues[0]?.message).toBe('Escribe el nombre de la habilidad');
  });
});

describe('KPI y alertas del tipo Habilidad', () => {
  const checkIn = (fecha: string, minutos: number, enRoadmap: boolean): CheckInDelTipo<DatosHabilidad> => ({
    fecha,
    estado: ESTADOS_DE_CHECK_IN.HECHO,
    energia: null,
    esfuerzo: null,
    datos: { habilidadId: HABILIDAD, minutos, esRepaso: false, enRoadmap },
  });

  it('KPI: minutos deliberados de los últimos 7 días', () => {
    const kpi = tipoHabilidad.calcularKpiPrincipal({
      checkIns: [checkIn('2026-12-01', 100, true), checkIn('2026-12-12', 45, true), checkIn('2026-12-16', 30, false)],
      config: {},
      hoy: '2026-12-16',
      metaSemanal: 300,
    });
    expect(kpi).toMatchObject({ valor: 75, meta: 300, unidad: 'min' });
  });

  it('alerta con dos semanas por debajo del 50 % en el roadmap', () => {
    const entrada = { config: {}, hoy: '2026-12-16', metaSemanal: null };
    const fuera = [checkIn('2026-12-04', 60, false), checkIn('2026-12-05', 20, true), checkIn('2026-12-12', 90, false), checkIn('2026-12-14', 30, true)];
    expect(evaluarAlertas(tipoHabilidad.reglasDeAlerta, { ...entrada, checkIns: fuera })).toHaveLength(1);
    const unaSemana = [checkIn('2026-12-05', 80, true), checkIn('2026-12-12', 90, false)];
    expect(evaluarAlertas(tipoHabilidad.reglasDeAlerta, { ...entrada, checkIns: unaSemana })).toHaveLength(0);
  });
});
