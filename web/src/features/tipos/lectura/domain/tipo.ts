// Módulo del tipo Lectura (ADR 0011, spec 008). `check_in.datos` es la fuente; un trigger lo proyecta a
// `sesion_lectura`. KPI en Hoy: días leídos en la semana contra la meta del hábito.
import { z } from 'zod';
import { RELEASES } from '../../domain/claves.ts';
import { diasDesdeLaUltimaSesion, sesionesDeLaSemana } from '../../domain/comunes.ts';
import { ESTADOS_DE_CHECK_IN, NIVELES_DE_CHECK_IN, type TipoDeSeguimiento } from '../../domain/contrato.ts';
import { librosEstancados } from './calculos.ts';
import { MAXIMO_DE_CITAS } from './libro.ts';

const textoOpcional = (maximo: number) => z.string().trim().max(maximo, `Máximo ${maximo} caracteres`).optional();

export const esquemaDatosLectura = z.object({
  libroId: z.uuid({ error: 'Elige un libro' }),
  minutos: z.number({ error: 'Escribe los minutos' }).int('Usa minutos enteros').min(0, 'No puede ser negativo').max(1440, 'Máximo 1440 minutos'),
  paginaFinal: z.number({ error: 'Escribe la página en la que quedaste' }).int('Usa un número entero').min(0, 'No puede ser negativa'),
  /** Lo calcula el formulario (página final ≥ total); sirve a la alerta de libro estancado. */
  libroTerminado: z.boolean().default(false),
  capitulo: textoOpcional(100),
  ideaClave: textoOpcional(1000),
  comoLoAplico: textoOpcional(1000),
  citas: z.array(z.string().trim().min(1).max(500)).max(MAXIMO_DE_CITAS, `Máximo ${MAXIMO_DE_CITAS} citas`).default([]),
});
export type DatosLectura = z.infer<typeof esquemaDatosLectura>;

export const esquemaConfigLectura = z.object({});
export type ConfigLectura = z.infer<typeof esquemaConfigLectura>;

export const DIAS_SIN_LEER_PARA_ALERTA = 3;

export const tipoLectura: TipoDeSeguimiento<DatosLectura, ConfigLectura> = {
  clave: 'LECTURA',
  nombre: 'Lectura',
  release: RELEASES.R1B,
  esquemaDatos: esquemaDatosLectura,
  esquemaConfig: esquemaConfigLectura,
  calcularKpiPrincipal: ({ checkIns, hoy, metaSemanal }) => ({
    nombre: 'Días leídos',
    valor: sesionesDeLaSemana(checkIns, hoy),
    meta: metaSemanal,
    unidad: 'días',
    direccion: 'MAS',
    rango: null,
  }),
  preguntasDeReflexion: [
    { texto: '¿Qué no entendiste?', nivel: NIVELES_DE_CHECK_IN.PROFUNDO },
    { texto: '¿Qué te lo impidió?', nivel: NIVELES_DE_CHECK_IN.RAPIDO, aplica: ({ estado }) => estado === ESTADOS_DE_CHECK_IN.NO_HECHO },
  ],
  reglasDeAlerta: [
    {
      clave: 'lectura-dias-sin-leer',
      prioridad: 2,
      evaluar({ checkIns, hoy }) {
        const dias = diasDesdeLaUltimaSesion(checkIns, hoy);
        if (dias === null || dias < DIAS_SIN_LEER_PARA_ALERTA) return null;
        return `Llevas ${dias} días sin leer. Diez minutos hoy ya cuentan.`;
      },
    },
    {
      clave: 'lectura-libro-estancado',
      prioridad: 1,
      evaluar({ checkIns, hoy }) {
        const estancados = librosEstancados(checkIns, hoy);
        if (estancados.length === 0) return null;
        return estancados.length === 1
          ? 'Un libro lleva 14 días sin avanzar. ¿Lo retomas o lo dejas?'
          : `${estancados.length} libros llevan 14 días sin avanzar. ¿Los retomas o los dejas?`;
      },
    },
  ],
  manualDelAgente:
    'Lectura: la persona registra minutos, página final, la idea clave sin mirar y cómo la aplica. ' +
    'Valora la constancia (días leídos) por encima de las páginas. Relaciona ideas con su vida solo si ella lo escribió. ' +
    'No calcules: interpreta el resumen.',
};
