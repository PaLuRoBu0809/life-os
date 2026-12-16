// Constancia de 28 días (HU-39, ADR 0010) con contracts/vectores-constancia.json.
// No hay rachas que vuelven a cero: es el % de días cumplidos entre los que tocaba.
import { diaDeLaSemana, rangoDeFechas, sumarDias } from '@/shared/fechas.ts';
import type { EstadoCheckIn } from '@/features/tipos';

export const DIAS_DE_CONSTANCIA = 28;

/** Un día del hábito: su estado si se registró, `NO_TOCA` si no tocaba, `null` si tocaba y no hay registro. */
export type EstadoDelDia = EstadoCheckIn | 'NO_TOCA' | null;

const VALOR_DEL_DIA: Readonly<Record<EstadoCheckIn, number>> = { HECHO: 1, PARCIAL: 0.5, NO_HECHO: 0 };

const valorDe = (dia: EstadoDelDia): number => (dia === null || dia === 'NO_TOCA' ? 0 : VALOR_DEL_DIA[dia]);

export interface Constancia {
  /** % entero de los días en que tocaba; null si no tocó ningún día. */
  readonly porcentaje: number | null;
  /** Los dos días más recientes en que tocaba valen 0: "No falles dos veces seguidas". */
  readonly dosFallosSeguidos: boolean;
}

/** `dias` va del más antiguo al más reciente. */
export function calcularConstancia(dias: readonly EstadoDelDia[]): Constancia {
  const tocaban = dias.filter((dia) => dia !== 'NO_TOCA');
  if (tocaban.length === 0) return { porcentaje: null, dosFallosSeguidos: false };
  const cumplido = tocaban.reduce((total, dia) => total + valorDe(dia), 0);
  const ultimos = tocaban.slice(-2);
  return {
    porcentaje: Math.round((cumplido / tocaban.length) * 100),
    dosFallosSeguidos: ultimos.length === 2 && ultimos.every((dia) => valorDe(dia) === 0),
  };
}

export const MENSAJE_DOS_FALLOS = 'No falles dos veces seguidas';

export interface HabitoParaConstancia {
  /** Días de la semana (Date.getDay()). */
  readonly dias: readonly number[];
  /** Fecha local de creación: antes no tocaba. */
  readonly creadoEn: string;
}

export interface RegistroDelDia {
  readonly fecha: string;
  readonly estado: EstadoCheckIn;
}

/**
 * Estado de cada día de la ventana que termina en `hoy`. Un día con registro cuenta aunque no tocara.
 * Hoy sin registro no cuenta todavía (el día no ha terminado).
 */
export function diasDelHabito(
  habito: HabitoParaConstancia,
  registros: readonly RegistroDelDia[],
  hoy: string,
  total = DIAS_DE_CONSTANCIA,
): readonly EstadoDelDia[] {
  const porFecha = new Map(registros.map((registro) => [registro.fecha, registro.estado] as const));
  return rangoDeFechas(sumarDias(hoy, 1 - total), hoy).map((fecha) => {
    const estado = porFecha.get(fecha);
    if (estado) return estado;
    if (fecha === hoy || fecha < habito.creadoEn || !habito.dias.includes(diaDeLaSemana(fecha))) return 'NO_TOCA';
    return null;
  });
}

/** Constancia de los 28 días que terminan en `hoy`. */
export const constanciaDelHabito = (habito: HabitoParaConstancia, registros: readonly RegistroDelDia[], hoy: string): Constancia =>
  calcularConstancia(diasDelHabito(habito, registros, hoy));
