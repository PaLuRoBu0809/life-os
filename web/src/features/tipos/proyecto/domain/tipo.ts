// Módulo del tipo Proyecto (ADR 0011, spec 012, HU-62). `check_in.datos` es la fuente del check-in de
// construcción; un trigger lo proyecta a `check_in_proyecto`. KPI en Hoy: horas de trabajo profundo de la
// semana contra la meta del hábito (P-31; los indicadores en verde viven en el Scorecard).
import { z } from 'zod';
import { RELEASES } from '../../domain/claves.ts';
import { deLaUltimaSemana, diasDesdeLaUltimaSesion, esSesion, redondear } from '../../domain/comunes.ts';
import { ESTADOS_DE_CHECK_IN, NIVELES_DE_CHECK_IN, type TipoDeSeguimiento } from '../../domain/contrato.ts';

export const ACERCA_META = { SI: 'SI', PARCIAL: 'PARCIAL', NO: 'NO' } as const;
export type AcercaMeta = (typeof ACERCA_META)[keyof typeof ACERCA_META];

const textoOpcional = (maximo: number) => z.string().trim().max(maximo, `Máximo ${maximo} caracteres`).optional();

export const esquemaDatosProyecto = z.object({
  proyectoId: z.uuid({ error: 'Elige un proyecto' }),
  avance: textoOpcional(1000),
  aprendido: textoOpcional(1000),
  bloqueos: textoOpcional(1000),
  siguientePaso: textoOpcional(300),
  horasProfundas: z.number({ error: 'Escribe las horas' }).min(0, 'No puede ser negativo').max(24, 'Máximo 24 horas'),
  acercaMeta: z.enum(ACERCA_META).optional(),
  porQue: textoOpcional(300),
});
export type DatosProyecto = z.infer<typeof esquemaDatosProyecto>;

export const esquemaConfigProyecto = z.object({});
export type ConfigProyecto = z.infer<typeof esquemaConfigProyecto>;

export const DIAS_SIN_CHECK_IN_PARA_ALERTA = 5;
export const VECES_SIN_ACERCAR_PARA_ALERTA = 3;

export const tipoProyecto: TipoDeSeguimiento<DatosProyecto, ConfigProyecto> = {
  clave: 'PROYECTO',
  nombre: 'Proyecto',
  release: RELEASES.R1C,
  esquemaDatos: esquemaDatosProyecto,
  esquemaConfig: esquemaConfigProyecto,
  calcularKpiPrincipal: ({ checkIns, hoy, metaSemanal }) => ({
    nombre: 'Horas profundas',
    valor: redondear(
      deLaUltimaSemana(checkIns, hoy)
        .filter(esSesion)
        .reduce((total, checkIn) => total + (checkIn.datos?.horasProfundas ?? 0), 0),
      1,
    ),
    meta: metaSemanal,
    unidad: 'h',
    direccion: 'MAS',
    rango: null,
  }),
  preguntasDeReflexion: [
    { texto: '¿Qué decisión tomas con lo que aprendiste?', nivel: NIVELES_DE_CHECK_IN.PROFUNDO },
    { texto: '¿Qué te lo impidió?', nivel: NIVELES_DE_CHECK_IN.RAPIDO, aplica: ({ estado }) => estado === ESTADOS_DE_CHECK_IN.NO_HECHO },
  ],
  reglasDeAlerta: [
    {
      clave: 'proyecto-sin-check-in',
      prioridad: 2,
      evaluar({ checkIns, hoy }) {
        const dias = diasDesdeLaUltimaSesion(checkIns, hoy);
        if (dias === null || dias <= DIAS_SIN_CHECK_IN_PARA_ALERTA) return null;
        return `Llevas ${dias} días sin registrar avance en tu proyecto. ¿Cuál es el siguiente paso más pequeño?`;
      },
    },
    {
      clave: 'proyecto-no-acerca',
      prioridad: 3,
      evaluar({ checkIns, hoy }) {
        const ultimos = checkIns
          .filter((checkIn) => checkIn.fecha <= hoy && esSesion(checkIn) && checkIn.datos?.acercaMeta !== undefined)
          .slice(-VECES_SIN_ACERCAR_PARA_ALERTA);
        if (ultimos.length < VECES_SIN_ACERCAR_PARA_ALERTA || !ultimos.every((checkIn) => checkIn.datos?.acercaMeta === ACERCA_META.NO)) return null;
        return 'Tres registros seguidos en que el trabajo no te acerca a la meta: revisa la dirección.';
      },
    },
  ],
  manualDelAgente:
    'Proyecto: check-in de construcción (avance, aprendizaje, bloqueos, siguiente paso, horas profundas y si acerca a la meta), ' +
    'OKR trimestral con 2 a 4 resultados clave e indicadores de avance semanales en verde o rojo. ' +
    'Distingue disciplina (indicadores en rojo) de estrategia (indicadores en verde y el resultado no se mueve). No calcules: interpreta el resumen.',
};
