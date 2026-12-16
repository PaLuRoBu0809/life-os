// Módulo del tipo Habilidad (ADR 0011, ADR 0020, spec 013, HU-65). `check_in.datos` es la fuente del registro
// de aprendizaje; un trigger lo proyecta a `sesion_habilidad`. KPI en Hoy: minutos deliberados de la semana
// (P-32; la retención vive en Habilidades porque el contrato solo recibe check-ins).
import { z } from 'zod';
import { sumarDias } from '@/shared/fechas.ts';
import { RELEASES } from '../../domain/claves.ts';
import { deLaUltimaSemana, esSesion } from '../../domain/comunes.ts';
import { ESTADOS_DE_CHECK_IN, NIVELES_DE_CHECK_IN, type CheckInDelTipo, type TipoDeSeguimiento } from '../../domain/contrato.ts';
import { tiempoEnRoadmap } from './habilidad.ts';

export const FUENTES_DE_APRENDIZAJE = {
  CURSO: 'CURSO',
  DOCUMENTACION: 'DOCUMENTACION',
  PROYECTO: 'PROYECTO',
  LIBRO: 'LIBRO',
  VIDEO: 'VIDEO',
  OTRA: 'OTRA',
} as const;
export type FuenteDeAprendizaje = (typeof FUENTES_DE_APRENDIZAJE)[keyof typeof FUENTES_DE_APRENDIZAJE];

export const NOMBRE_DE_FUENTE: Readonly<Record<FuenteDeAprendizaje, string>> = {
  CURSO: 'Curso',
  DOCUMENTACION: 'Documentación',
  PROYECTO: 'Proyecto',
  LIBRO: 'Libro',
  VIDEO: 'Video',
  OTRA: 'Otra',
};

export const FUNCIONA = { SI: 'SI', PARCIAL: 'PARCIAL', NO: 'NO' } as const;
export type Funciona = (typeof FUNCIONA)[keyof typeof FUNCIONA];

export const esquemaDatosHabilidad = z.object({
  habilidadId: z.uuid({ error: 'Elige una habilidad' }),
  minutos: z.number({ error: 'Escribe los minutos' }).int('Usa minutos enteros').min(0, 'Los minutos no pueden ser negativos').max(1440, 'Máximo 1440 minutos'),
  dificultad: z.number().int().min(1, 'La dificultad va de 1 a 5').max(5, 'La dificultad va de 1 a 5').optional(),
  aprendido: z.string().trim().max(1000, 'Máximo 1000 caracteres').optional(),
  fuente: z.enum(FUENTES_DE_APRENDIZAJE).optional(),
  esRepaso: z.boolean(),
  funciona: z.enum(FUNCIONA).optional(),
  /** Si la habilidad estaba en el roadmap al registrar (false = desvío, HU-68). */
  enRoadmap: z.boolean().optional(),
});
export type DatosHabilidad = z.infer<typeof esquemaDatosHabilidad>;

export const esquemaConfigHabilidad = z.object({});
export type ConfigHabilidad = z.infer<typeof esquemaConfigHabilidad>;

export const PORCENTAJE_MINIMO_EN_ROADMAP = 50;

const aSesiones = (checkIns: readonly CheckInDelTipo<DatosHabilidad>[]) =>
  checkIns.filter(esSesion).flatMap((checkIn) => (checkIn.datos ? [{ fecha: checkIn.fecha, minutos: checkIn.datos.minutos, enRoadmap: checkIn.datos.enRoadmap ?? true }] : []));

/** Dos semanas seguidas (los 14 días que terminan hoy) con menos del 50 % del tiempo en el roadmap. */
export function dosSemanasFueraDelRoadmap(checkIns: readonly CheckInDelTipo<DatosHabilidad>[], hoy: string): boolean {
  const sesiones = aSesiones(checkIns);
  return [0, 7].every((desplazamiento) => {
    const hasta = sumarDias(hoy, -desplazamiento);
    const { porcentaje } = tiempoEnRoadmap(sesiones, sumarDias(hasta, -6), hasta);
    return porcentaje !== null && porcentaje < PORCENTAJE_MINIMO_EN_ROADMAP;
  });
}

export const tipoHabilidad: TipoDeSeguimiento<DatosHabilidad, ConfigHabilidad> = {
  clave: 'HABILIDAD',
  nombre: 'Habilidad',
  release: RELEASES.R1C,
  esquemaDatos: esquemaDatosHabilidad,
  esquemaConfig: esquemaConfigHabilidad,
  calcularKpiPrincipal: ({ checkIns, hoy, metaSemanal }) => ({
    nombre: 'Minutos deliberados',
    valor: deLaUltimaSemana(checkIns, hoy)
      .filter(esSesion)
      .reduce((total, checkIn) => total + (checkIn.datos?.minutos ?? 0), 0),
    meta: metaSemanal,
    unidad: 'min',
    direccion: 'MAS',
    rango: null,
  }),
  preguntasDeReflexion: [
    { texto: '¿Qué pregunta te harías para comprobar que lo entendiste?', nivel: NIVELES_DE_CHECK_IN.PROFUNDO },
    { texto: '¿Qué te lo impidió?', nivel: NIVELES_DE_CHECK_IN.RAPIDO, aplica: ({ estado }) => estado === ESTADOS_DE_CHECK_IN.NO_HECHO },
  ],
  reglasDeAlerta: [
    {
      clave: 'habilidad-fuera-del-roadmap',
      prioridad: 1,
      evaluar: ({ checkIns, hoy }) =>
        dosSemanasFueraDelRoadmap(checkIns, hoy) ? 'Dos semanas con menos de la mitad de tu tiempo dentro del roadmap. ¿Es un desvío que quieres?' : null,
    },
  ],
  manualDelAgente:
    'Habilidad: registro de aprendizaje (qué aprendí, fuente, nuevo o repaso, si funciona, minutos deliberados y dificultad 1–5) ' +
    'en un mapa propio de habilidades conectadas. Retención = % de aciertos en repasos FSRS de 28 días; % dentro del roadmap = minutos en ' +
    'habilidades del roadmap / minutos totales. Un registro fuera del roadmap es un desvío, no un error. No calcules: interpreta el resumen.',
};
