// KPIs de Hoy (HU-06, P-11) con contracts/vectores-kpis.json. Puro: recibe hábitos y check-ins ya leídos.
import { estaEntre, sumarDias } from '@/shared/fechas.ts';
import { redondear, registroDeTipos, sesionesDeLaSemana, type CheckInDelTipo, type ClaveTipo, type DireccionKpi, type EstadoCheckIn, type ValorKpi } from '@/features/tipos';

export const MAXIMO_KPIS = 5;
const UMBRAL_IGUAL_PCT = 1;
const DIAS_PARA_ORDENAR = 28;

export const TENDENCIAS = {
  SUBE: 'SUBE',
  BAJA: 'BAJA',
  IGUAL: 'IGUAL',
  EN_RANGO: 'EN_RANGO',
  FUERA_DE_RANGO: 'FUERA_DE_RANGO',
  SIN_REFERENCIA: 'SIN_REFERENCIA',
} as const;
export type Tendencia = (typeof TENDENCIAS)[keyof typeof TENDENCIAS];

export const COLORES_DE_TENDENCIA = { BIEN: 'BIEN', ATENCION: 'ATENCION', NEUTRO: 'NEUTRO' } as const;
export type ColorDeTendencia = (typeof COLORES_DE_TENDENCIA)[keyof typeof COLORES_DE_TENDENCIA];

export interface ResultadoDeTendencia {
  readonly tendencia: Tendencia;
  readonly color: ColorDeTendencia;
  readonly deltaPct: number | null;
}

/** Tendencia frente al periodo anterior; el color depende de la dirección (un "menos es mejor" que sube es coral). */
export function calcularTendencia(
  direccion: DireccionKpi,
  anterior: number | null,
  actual: number | null,
  rango: readonly [number, number] | null = null,
): ResultadoDeTendencia {
  if (anterior === null || actual === null) return { tendencia: TENDENCIAS.SIN_REFERENCIA, color: COLORES_DE_TENDENCIA.NEUTRO, deltaPct: null };
  const deltaPct = anterior === 0 ? null : redondear(((actual - anterior) / Math.abs(anterior)) * 100, 1);
  if (direccion === 'RANGO' && rango) {
    const dentro = actual >= rango[0] && actual <= rango[1];
    return dentro
      ? { tendencia: TENDENCIAS.EN_RANGO, color: COLORES_DE_TENDENCIA.BIEN, deltaPct }
      : { tendencia: TENDENCIAS.FUERA_DE_RANGO, color: COLORES_DE_TENDENCIA.ATENCION, deltaPct };
  }
  const igual = deltaPct === null ? actual === anterior : Math.abs(deltaPct) < UMBRAL_IGUAL_PCT;
  if (igual) return { tendencia: TENDENCIAS.IGUAL, color: COLORES_DE_TENDENCIA.NEUTRO, deltaPct };
  const sube = actual > anterior;
  const bueno = direccion === 'MENOS' ? !sube : sube;
  return {
    tendencia: sube ? TENDENCIAS.SUBE : TENDENCIAS.BAJA,
    color: bueno ? COLORES_DE_TENDENCIA.BIEN : COLORES_DE_TENDENCIA.ATENCION,
    deltaPct,
  };
}

/** Barra de progreso: min(100, valor/meta × 100) entero; null sin meta. */
export function calcularProgreso(valor: number | null, meta: number | null): number | null {
  if (valor === null || meta === null || meta <= 0) return null;
  return Math.min(100, Math.round((valor / meta) * 100));
}

/** Lo que Hoy necesita de un hábito. */
export interface HabitoDeHoy {
  readonly id: string;
  readonly areaId: string;
  readonly tipo: ClaveTipo;
  readonly frase: string;
  readonly dias: readonly number[];
  readonly hora: string | null;
  readonly creadoEn: string;
  readonly metaSemanal: number;
  /** `configDelHabito(habito)`. */
  readonly config: unknown;
}

/** Lo que Hoy necesita de un check-in. */
export interface CheckInDeHoy {
  readonly habitoId: string;
  readonly fecha: string;
  readonly estado: EstadoCheckIn;
  readonly energia: number | null;
  readonly esfuerzo: number | null;
  readonly datos: unknown;
}

/** Check-ins de un hábito con sus datos validados por el esquema del tipo (si no encajan: null). */
export function checkInsDelTipo(habito: HabitoDeHoy, checkIns: readonly CheckInDeHoy[]): readonly CheckInDelTipo<unknown>[] {
  const modulo = registroDeTipos.obtenerTipo(habito.tipo).modulo;
  return checkIns
    .filter((checkIn) => checkIn.habitoId === habito.id)
    .map((checkIn) => ({
      fecha: checkIn.fecha,
      estado: checkIn.estado,
      energia: checkIn.energia,
      esfuerzo: checkIn.esfuerzo,
      datos: modulo ? (modulo.esquemaDatos.safeParse(checkIn.datos).data ?? null) : null,
    }));
}

/** KPI de un hábito en la fecha dada; los tipos sin módulo usan sesiones de la semana contra la meta. */
export function kpiDelHabito(habito: HabitoDeHoy, checkIns: readonly CheckInDelTipo<unknown>[], hoy: string): ValorKpi {
  const hasta = checkIns.filter((checkIn) => checkIn.fecha <= hoy);
  const modulo = registroDeTipos.obtenerTipo(habito.tipo).modulo;
  const config = modulo?.esquemaConfig.safeParse(habito.config);
  if (modulo && config?.success) return modulo.calcularKpiPrincipal({ checkIns: hasta, config: config.data, hoy, metaSemanal: habito.metaSemanal });
  return { nombre: 'Días cumplidos', valor: sesionesDeLaSemana(hasta, hoy), meta: habito.metaSemanal, unidad: 'días', direccion: 'MAS', rango: null };
}

export interface KpiDeHoy extends ValorKpi {
  readonly habitoId: string;
  readonly frase: string;
  readonly progreso: number | null;
  readonly tendencia: ResultadoDeTendencia;
}

/**
 * Los KPIs de Hoy (P-11): el principal de cada hábito activo, máximo 5, ordenados por número de
 * check-ins en 28 días (empate: el orden de los hábitos). La tendencia compara con 7 días antes.
 */
export function kpisDeHoy(habitos: readonly HabitoDeHoy[], checkIns: readonly CheckInDeHoy[], hoy: string): readonly KpiDeHoy[] {
  const desde = sumarDias(hoy, 1 - DIAS_PARA_ORDENAR);
  return habitos
    .map((habito, orden) => ({
      habito,
      orden,
      registros: checkIns.filter((checkIn) => checkIn.habitoId === habito.id && estaEntre(checkIn.fecha, desde, hoy)).length,
    }))
    .sort((a, b) => b.registros - a.registros || a.orden - b.orden)
    .slice(0, MAXIMO_KPIS)
    .map(({ habito }) => {
      const delTipo = checkInsDelTipo(habito, checkIns);
      const actual = kpiDelHabito(habito, delTipo, hoy);
      const anterior = kpiDelHabito(habito, delTipo, sumarDias(hoy, -7));
      return {
        ...actual,
        habitoId: habito.id,
        frase: habito.frase,
        progreso: actual.direccion === 'MAS' ? calcularProgreso(actual.valor, actual.meta) : null,
        tendencia: calcularTendencia(actual.direccion, anterior.valor, actual.valor, actual.rango),
      };
    });
}
