// Metas por niveles (HU-71; ADR 0017). Puro. Una meta es un `objetivo` con horizonte, periodo, padre opcional
// y medición: contar check-ins de un hábito o promediar sus metas hijas (P-33).
import { z } from 'zod';
import { lunesDeLaSemana, sumarDias } from '@/shared/fechas.ts';

export const HORIZONTES = { DIARIO: 'DIARIO', SEMANAL: 'SEMANAL', MENSUAL: 'MENSUAL', TRIMESTRAL: 'TRIMESTRAL', SEMESTRAL: 'SEMESTRAL' } as const;
export type Horizonte = (typeof HORIZONTES)[keyof typeof HORIZONTES];

/** De mayor a menor, como se recorren en la pantalla. */
export const HORIZONTES_DE_MAYOR_A_MENOR: readonly Horizonte[] = ['SEMESTRAL', 'TRIMESTRAL', 'MENSUAL', 'SEMANAL', 'DIARIO'];

export const NOMBRE_DE_HORIZONTE: Readonly<Record<Horizonte, string>> = {
  DIARIO: 'Diaria',
  SEMANAL: 'Semanal',
  MENSUAL: 'Mensual',
  TRIMESTRAL: 'Trimestral',
  SEMESTRAL: 'Semestral',
};

const ORDEN: Readonly<Record<Horizonte, number>> = { DIARIO: 1, SEMANAL: 2, MENSUAL: 3, TRIMESTRAL: 4, SEMESTRAL: 5 };
export const esMayor = (a: Horizonte, b: Horizonte): boolean => ORDEN[a] > ORDEN[b];

export const TIPOS_DE_MEDICION_DE_META = { CONTEO_CHECK_INS: 'CONTEO_CHECK_INS', PROMEDIO_DE_HIJAS: 'PROMEDIO_DE_HIJAS' } as const;

export const MENSAJE_SIN_MEDICION = '¿Cómo se mide? Elige un hábito para contar sus check-ins o el promedio de sus metas hijas';
export const MENSAJE_PADRE_MENOR = 'La meta padre debe tener un horizonte mayor';

export const esquemaMedicionDeMeta = z.discriminatedUnion(
  'tipo',
  [
  z.object({
    tipo: z.literal(TIPOS_DE_MEDICION_DE_META.CONTEO_CHECK_INS),
    habitoId: z.string({ error: 'Elige el hábito que cuenta' }).min(1, 'Elige el hábito que cuenta'),
    meta: z.number({ error: 'Escribe cuántas veces' }).int('Usa un número entero').min(1, 'La meta es de al menos 1'),
  }),
  z.object({ tipo: z.literal(TIPOS_DE_MEDICION_DE_META.PROMEDIO_DE_HIJAS) }),
  ],
  { error: (problema) => (problema.input === undefined ? MENSAJE_SIN_MEDICION : undefined) },
);
export type MedicionDeMeta = z.infer<typeof esquemaMedicionDeMeta>;

export const esquemaNuevaMeta = z.object({
  resultado: z.string().trim().min(1, 'Escribe la meta').max(200, 'Máximo 200 caracteres'),
  areaId: z.uuid({ error: 'Elige un área' }),
  horizonte: z.enum(HORIZONTES),
  padreId: z.uuid().nullable(),
  medicion: esquemaMedicionDeMeta,
});
export type NuevaMeta = z.infer<typeof esquemaNuevaMeta>;

export interface Meta {
  readonly id: string;
  readonly areaId: string;
  readonly resultado: string;
  readonly horizonte: Horizonte;
  readonly inicio: string;
  readonly fin: string;
  readonly padreId: string | null;
  /** `objetivo.medicion` tal cual (también OKR y resultados clave de Proyecto). */
  readonly medicion: unknown;
  readonly cerradoEn: string | null;
  readonly avanceFinal: number | null;
  readonly archivadoEn: string | null;
}

/** Error al enlazar con ese padre, o null (HU-71; la base lo vuelve a validar). */
export const validarPadre = (horizonteDelPadre: Horizonte, horizonte: Horizonte): string | null => (esMayor(horizonteDelPadre, horizonte) ? null : MENSAJE_PADRE_MENOR);

const ultimoDiaDelMes = (anio: number, mes: number): string => new Date(Date.UTC(anio, mes, 0)).toISOString().slice(0, 10);
const primerDia = (anio: number, mes: number): string => `${anio}-${String(mes).padStart(2, '0')}-01`;

/** Periodo del horizonte que contiene la fecha (ADR 0017): día, semana de lunes a domingo, mes, trimestre o semestre. */
export function periodoDe(horizonte: Horizonte, fecha: string): { readonly inicio: string; readonly fin: string } {
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7));
  switch (horizonte) {
    case HORIZONTES.DIARIO:
      return { inicio: fecha, fin: fecha };
    case HORIZONTES.SEMANAL: {
      const lunes = lunesDeLaSemana(fecha);
      return { inicio: lunes, fin: sumarDias(lunes, 6) };
    }
    case HORIZONTES.MENSUAL:
      return { inicio: primerDia(anio, mes), fin: ultimoDiaDelMes(anio, mes) };
    case HORIZONTES.TRIMESTRAL: {
      const primerMes = Math.floor((mes - 1) / 3) * 3 + 1;
      return { inicio: primerDia(anio, primerMes), fin: ultimoDiaDelMes(anio, primerMes + 2) };
    }
    case HORIZONTES.SEMESTRAL: {
      const primerMes = mes <= 6 ? 1 : 7;
      return { inicio: primerDia(anio, primerMes), fin: ultimoDiaDelMes(anio, primerMes + 5) };
    }
  }
}
