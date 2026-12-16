// Hábitos (HU-07, spec 003): plan "si [disparador], entonces [acción]" con días, hora, tipo y meta.
import { z } from 'zod';
import { NIVELES_DE_CHECK_IN, type ClaveTipo, type Metrica, type NivelCheckIn } from '@/features/tipos';

/** Días en el orden de la semana colombiana (lunes primero). `valor` = Date.getDay() (0 = domingo). */
export const DIAS_DE_LA_SEMANA = [
  { valor: 1, corto: 'L', nombre: 'Lunes' },
  { valor: 2, corto: 'M', nombre: 'Martes' },
  { valor: 3, corto: 'X', nombre: 'Miércoles' },
  { valor: 4, corto: 'J', nombre: 'Jueves' },
  { valor: 5, corto: 'V', nombre: 'Viernes' },
  { valor: 6, corto: 'S', nombre: 'Sábado' },
  { valor: 0, corto: 'D', nombre: 'Domingo' },
] as const;

export const LARGO_MAXIMO_PLAN = 200;
export const META_MAXIMA = 99;

export const esquemaPlan = z.object({
  disparador: z.string().trim().max(LARGO_MAXIMO_PLAN, `Máximo ${LARGO_MAXIMO_PLAN} caracteres`),
  accion: z
    .string()
    .trim()
    .min(1, 'Escribe qué vas a hacer')
    .max(LARGO_MAXIMO_PLAN, `Máximo ${LARGO_MAXIMO_PLAN} caracteres`),
  dias: z.array(z.number().int().min(0).max(6)).min(1, 'Elige al menos un día'),
});

export const PERIODOS_DE_META = { SEMANAL: 'SEMANAL' } as const;

export const esquemaMeta = z.object({
  descripcion: z.string().min(1),
  valor: z
    .number({ error: 'Escribe un número' })
    .int('Usa un número entero')
    .min(1, 'Mínimo 1')
    .max(META_MAXIMA, `Máximo ${META_MAXIMA}`),
  unidad: z.string().min(1),
  periodo: z.enum(PERIODOS_DE_META),
});

export type MetaDeHabito = z.infer<typeof esquemaMeta>;

export const esquemaHora = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Usa el formato 07:30')
  .nullable();

export interface NuevoHabito {
  readonly areaId: string;
  readonly objetivoId: string | null;
  readonly tipo: ClaveTipo;
  readonly disparador: string;
  readonly accion: string;
  readonly dias: readonly number[];
  readonly hora: string | null;
  readonly meta: MetaDeHabito;
  readonly nivelPorDefecto: NivelCheckIn;
  /** Solo Personalizado (HU-15); vacío en los demás tipos. */
  readonly metricas: readonly Metrica[];
}

export interface Habito extends NuevoHabito {
  readonly id: string;
  /** `habito.config` tal como está guardada; cada tipo la valida con su `esquemaConfig`. */
  readonly config: unknown;
  /** Fecha local en que se creó: antes no cuenta para la constancia. */
  readonly creadoEn: string;
}

/** La config que reciben los cálculos del tipo: la guardada más las métricas de Personalizado. */
export function configDelHabito(habito: Pick<Habito, 'config' | 'metricas'>): unknown {
  const guardada = typeof habito.config === 'object' && habito.config !== null ? habito.config : {};
  return { ...guardada, metricas: habito.metricas };
}

/** Meta abierta a la que se puede enlazar un hábito (paso 2). */
export interface ObjetivoResumido {
  readonly id: string;
  readonly areaId: string;
  readonly resultado: string;
}

export const NIVEL_POR_DEFECTO: NivelCheckIn = NIVELES_DE_CHECK_IN.ESTANDAR;

const sinPuntoFinal = (texto: string): string => texto.trim().replace(/[.\s]+$/, '');
const minusculaInicial = (texto: string): string => texto.charAt(0).toLowerCase() + texto.slice(1);
const mayusculaInicial = (texto: string): string => texto.charAt(0).toUpperCase() + texto.slice(1);

/**
 * "Si salgo de clase, entonces voy al gimnasio" (HU-07, criterio 8).
 * Acepta que la persona escriba o no el "si" y el "entonces". Sin disparador queda solo la acción.
 */
export function fraseDelPlan(plan: Pick<NuevoHabito, 'disparador' | 'accion'>): string {
  const accion = minusculaInicial(sinPuntoFinal(plan.accion).replace(/^entonces\s+/i, ''));
  const disparador = minusculaInicial(sinPuntoFinal(plan.disparador).replace(/^si\s+/i, '').replace(/,$/, ''));
  if (!disparador) return mayusculaInicial(accion);
  return `Si ${disparador}, entonces ${accion}`;
}

/** ¿Toca este hábito en la fecha dada? Usa el día local del dispositivo. */
export const tocaEnFecha = (dias: readonly number[], fecha: Date): boolean => dias.includes(fecha.getDay());

/** "Todos los días", "Entre semana", "Fin de semana" o "L, X, V". */
export function describirDias(dias: readonly number[]): string {
  const elegidos = new Set(dias);
  if (elegidos.size === 7) return 'Todos los días';
  const entreSemana = [1, 2, 3, 4, 5];
  if (elegidos.size === 5 && entreSemana.every((dia) => elegidos.has(dia))) return 'Entre semana';
  if (elegidos.size === 2 && elegidos.has(0) && elegidos.has(6)) return 'Fin de semana';
  return DIAS_DE_LA_SEMANA.filter((dia) => elegidos.has(dia.valor))
    .map((dia) => dia.corto)
    .join(', ');
}
