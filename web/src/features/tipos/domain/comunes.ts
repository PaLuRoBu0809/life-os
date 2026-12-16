// Cálculos que comparten varios tipos. Puros.
import { estaEntre, sumarDias, diasEntre } from '@/shared/fechas.ts';
import { ESTADOS_DE_CHECK_IN, type CheckInDelTipo } from './contrato.ts';

/** Redondeo con decimales fijos (contracts/README: 1 decimal en kg y %, entero en KPIs). */
export const redondear = (valor: number, decimales = 0): number => {
  const factor = 10 ** decimales;
  return Math.round(valor * factor) / factor;
};

/** Un check-in cuenta como sesión si se hizo, aunque sea en parte. */
export const esSesion = (checkIn: Pick<CheckInDelTipo<unknown>, 'estado'>): boolean =>
  checkIn.estado === ESTADOS_DE_CHECK_IN.HECHO || checkIn.estado === ESTADOS_DE_CHECK_IN.PARCIAL;

/** Los check-ins de los 7 días que terminan en `hoy` (incluido). */
export const deLaUltimaSemana = <Datos>(checkIns: readonly CheckInDelTipo<Datos>[], hoy: string): readonly CheckInDelTipo<Datos>[] =>
  checkIns.filter((checkIn) => estaEntre(checkIn.fecha, sumarDias(hoy, -6), hoy));

/** Días distintos con sesión en los 7 días que terminan en `hoy`. */
export const sesionesDeLaSemana = (checkIns: readonly CheckInDelTipo<unknown>[], hoy: string): number =>
  new Set(deLaUltimaSemana(checkIns, hoy).filter(esSesion).map((checkIn) => checkIn.fecha)).size;

/** Días desde la última sesión; null si nunca hubo. */
export function diasDesdeLaUltimaSesion(checkIns: readonly CheckInDelTipo<unknown>[], hoy: string): number | null {
  const fechas = checkIns.filter(esSesion).map((checkIn) => checkIn.fecha).filter((fecha) => fecha <= hoy);
  if (fechas.length === 0) return null;
  const ultima = fechas.reduce((mayor, fecha) => (fecha > mayor ? fecha : mayor));
  return diasEntre(ultima, hoy);
}
