// Módulo del tipo Fuerza (ADR 0011, spec 005). Las series viven en `serie` (P-09); el check-in guarda
// `datos = { rutinaId, duracionMinutos }`. KPI en Hoy: sesiones de la semana contra la meta del hábito.
import { z } from 'zod';
import { RELEASES } from '../../domain/claves.ts';
import { diasDesdeLaUltimaSesion, sesionesDeLaSemana } from '../../domain/comunes.ts';
import { ESTADOS_DE_CHECK_IN, NIVELES_DE_CHECK_IN, type TipoDeSeguimiento } from '../../domain/contrato.ts';

export const esquemaDatosFuerza = z.object({
  rutinaId: z.uuid(),
  duracionMinutos: z.number().int().min(0),
});
export type DatosFuerza = z.infer<typeof esquemaDatosFuerza>;

export const esquemaConfigFuerza = z.object({});
export type ConfigFuerza = z.infer<typeof esquemaConfigFuerza>;

export const DIAS_SIN_ENTRENAR_PARA_ALERTA = 7;

export const tipoFuerza: TipoDeSeguimiento<DatosFuerza, ConfigFuerza> = {
  clave: 'FUERZA',
  nombre: 'Fuerza',
  release: RELEASES.R1A,
  esquemaDatos: esquemaDatosFuerza,
  esquemaConfig: esquemaConfigFuerza,
  calcularKpiPrincipal: ({ checkIns, hoy, metaSemanal }) => ({
    nombre: 'Sesiones de gimnasio',
    valor: sesionesDeLaSemana(checkIns, hoy),
    meta: metaSemanal,
    unidad: 'sesiones',
    direccion: 'MAS',
    rango: null,
  }),
  preguntasDeReflexion: [
    { texto: '¿Cómo te fue y qué aprendiste?', nivel: NIVELES_DE_CHECK_IN.ESTANDAR },
    { texto: '¿Por qué crees que salió así? ¿Qué ajustas?', nivel: NIVELES_DE_CHECK_IN.PROFUNDO },
    { texto: '¿Cómo dormiste?', nivel: NIVELES_DE_CHECK_IN.ESTANDAR, aplica: ({ energia }) => energia !== null && energia <= 2 },
    { texto: '¿Qué te lo impidió?', nivel: NIVELES_DE_CHECK_IN.RAPIDO, aplica: ({ estado }) => estado === ESTADOS_DE_CHECK_IN.NO_HECHO },
  ],
  reglasDeAlerta: [
    {
      clave: 'fuerza-sin-entrenar',
      prioridad: 3,
      evaluar({ checkIns, hoy }) {
        const dias = diasDesdeLaUltimaSesion(checkIns, hoy);
        if (dias === null || dias <= DIAS_SIN_ENTRENAR_PARA_ALERTA) return null;
        return `Llevas ${dias} días sin entrenar. Una sesión corta también cuenta.`;
      },
    },
  ],
  manualDelAgente:
    'Fuerza: la persona escribe el plan de la próxima sesión por ejercicio y la app compara real contra plan. ' +
    'Volumen = Σ peso × reps; 1RM estimado (Epley). RIR ≥ 3 sugiere subir carga, ≤ 1 repetir. ' +
    'La propuesta del siguiente plan solo cuenta si la persona la confirma. No calcules: interpreta el resumen.',
};
