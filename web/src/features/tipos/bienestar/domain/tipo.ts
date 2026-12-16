// Módulo del tipo Bienestar / mindset (ADR 0011, spec 009, HU-70). Sin tablas propias: todo va en `check_in.datos`.
// KPI en Hoy: ánimo promedio de 7 días (P-30). Lenguaje neutro, sin diagnósticos.
import { z } from 'zod';
import { RELEASES } from '../../domain/claves.ts';
import { deLaUltimaSemana } from '../../domain/comunes.ts';
import { ESTADOS_DE_CHECK_IN, NIVELES_DE_CHECK_IN, type TipoDeSeguimiento } from '../../domain/contrato.ts';
import { promedio, suenoCortoSeguido } from './calculos.ts';

export const ESCALA_MINIMA = 1;
export const ESCALA_MAXIMA = 5;

const escala = (mensaje: string) => z.number({ error: mensaje }).int().min(ESCALA_MINIMA, mensaje).max(ESCALA_MAXIMA, mensaje);
const textoOpcional = (maximo: number) => z.string().trim().max(maximo, `Máximo ${maximo} caracteres`).optional();

export const esquemaDatosBienestar = z.object({
  /** El único obligatorio (HU-70). */
  animo: escala('Elige cómo está tu ánimo, de 1 a 5'),
  palabra: textoOpcional(40),
  energia: escala('La energía va de 1 a 5').optional(),
  enfoque: escala('El enfoque va de 1 a 5').optional(),
  horasDeSueno: z.number().min(0, 'No puede ser negativo').max(24, 'Máximo 24 horas').optional(),
  queFunciono: textoOpcional(500),
  queNo: textoOpcional(500),
  leccion: textoOpcional(500),
});
export type DatosBienestar = z.infer<typeof esquemaDatosBienestar>;

export const esquemaConfigBienestar = z.object({});
export type ConfigBienestar = z.infer<typeof esquemaConfigBienestar>;

export const NOCHES_DE_SUENO_CORTO = 3;
export const HORAS_DE_SUENO_CORTO = 6;

export const tipoBienestar: TipoDeSeguimiento<DatosBienestar, ConfigBienestar> = {
  clave: 'BIENESTAR',
  nombre: 'Bienestar',
  release: RELEASES.R1B,
  esquemaDatos: esquemaDatosBienestar,
  esquemaConfig: esquemaConfigBienestar,
  calcularKpiPrincipal: ({ checkIns, hoy }) => ({
    nombre: 'Ánimo promedio',
    valor: promedio(deLaUltimaSemana(checkIns, hoy).flatMap((checkIn) => (checkIn.datos ? [checkIn.datos.animo] : []))),
    meta: ESCALA_MAXIMA,
    unidad: 'de 5',
    direccion: 'MAS',
    rango: null,
  }),
  preguntasDeReflexion: [
    { texto: '¿Qué te ayudó hoy a sentirte así?', nivel: NIVELES_DE_CHECK_IN.PROFUNDO },
    { texto: '¿Qué te lo impidió?', nivel: NIVELES_DE_CHECK_IN.RAPIDO, aplica: ({ estado }) => estado === ESTADOS_DE_CHECK_IN.NO_HECHO },
  ],
  reglasDeAlerta: [
    {
      clave: 'bienestar-sueno-corto',
      prioridad: 2,
      evaluar({ checkIns, hoy }) {
        const horas = checkIns
          .filter((checkIn) => checkIn.fecha <= hoy)
          .flatMap((checkIn) => (checkIn.datos?.horasDeSueno === undefined ? [] : [checkIn.datos.horasDeSueno]));
        if (!suenoCortoSeguido(horas, NOCHES_DE_SUENO_CORTO, HORAS_DE_SUENO_CORTO)) return null;
        return 'Tres noches seguidas con menos de 6 horas de sueño. ¿Qué puedes mover para descansar más?';
      },
    },
  ],
  manualDelAgente:
    'Bienestar: ánimo, energía y enfoque de 1 a 5, horas de sueño opcionales y una lección. ' +
    'Busca relaciones con otras áreas solo si el resumen las trae calculadas. Lenguaje neutro: nunca diagnostiques ni des consejo médico.',
};
