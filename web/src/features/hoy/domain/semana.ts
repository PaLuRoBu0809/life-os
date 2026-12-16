// Vista Semana (HU-43, P-14): mapa de calor áreas × 7 días y KPIs semanales.
import { rangoDeFechas, sumarDias, lunesDeLaSemana, diaDeLaSemana } from '@/shared/fechas.ts';
import { calcularConstancia, diasDelHabito } from '@/features/progreso';
import type { CheckInDeHoy, HabitoDeHoy } from './kpis.ts';

export const CELDAS = { HECHO: 'HECHO', PARCIAL: 'PARCIAL', FALLO: 'FALLO', NO_TOCA: 'NO_TOCA', PENDIENTE: 'PENDIENTE' } as const;
export type Celda = (typeof CELDAS)[keyof typeof CELDAS];

export interface FilaDelMapa {
  readonly areaId: string;
  readonly celdas: readonly Celda[];
}

export const diasDeLaSemana = (hoy: string): readonly string[] => rangoDeFechas(lunesDeLaSemana(hoy), sumarDias(lunesDeLaSemana(hoy), 6));

/** Una celda: verde si se cumplió todo, verde claro si en parte, coral si falló, gris si no tocaba o aún no llega. */
function celdaDelDia(habitos: readonly HabitoDeHoy[], checkIns: readonly CheckInDeHoy[], fecha: string, hoy: string): Celda {
  if (fecha > hoy) return CELDAS.PENDIENTE;
  let pendienteHoy = false;
  const valores = habitos.flatMap((habito) => {
    const registro = checkIns.find((checkIn) => checkIn.habitoId === habito.id && checkIn.fecha === fecha);
    if (registro) return [registro.estado === 'HECHO' ? 1 : registro.estado === 'PARCIAL' ? 0.5 : 0];
    const tocaba = fecha >= habito.creadoEn && habito.dias.includes(diaDeLaSemana(fecha));
    if (!tocaba) return [];
    if (fecha !== hoy) return [0];
    pendienteHoy = true;
    return [];
  });
  if (valores.length === 0) return pendienteHoy ? CELDAS.PENDIENTE : CELDAS.NO_TOCA;
  if (valores.every((valor) => valor === 1)) return CELDAS.HECHO;
  if (valores.some((valor) => valor > 0)) return CELDAS.PARCIAL;
  return CELDAS.FALLO;
}

export function mapaDeCalor(areaIds: readonly string[], habitos: readonly HabitoDeHoy[], checkIns: readonly CheckInDeHoy[], hoy: string): readonly FilaDelMapa[] {
  const dias = diasDeLaSemana(hoy);
  return areaIds.map((areaId) => {
    const deArea = habitos.filter((habito) => habito.areaId === areaId);
    return { areaId, celdas: dias.map((fecha) => celdaDelDia(deArea, checkIns, fecha, hoy)) };
  });
}

export interface KpisDeLaSemana {
  /** % de la semana cumplida (constancia de lunes a hoy de todos los hábitos). */
  readonly porcentajeCumplido: number | null;
  readonly sesiones: number;
  readonly metaDeSesiones: number;
}

export function kpisDeLaSemana(habitos: readonly HabitoDeHoy[], checkIns: readonly CheckInDeHoy[], hoy: string): KpisDeLaSemana {
  const lunes = lunesDeLaSemana(hoy);
  const diasTranscurridos = rangoDeFechas(lunes, hoy).length;
  const dias = habitos.flatMap((habito) =>
    diasDelHabito(
      habito,
      checkIns.filter((checkIn) => checkIn.habitoId === habito.id),
      hoy,
      diasTranscurridos,
    ),
  );
  const sesiones = checkIns.filter((checkIn) => checkIn.fecha >= lunes && checkIn.fecha <= hoy && checkIn.estado !== 'NO_HECHO').length;
  return {
    porcentajeCumplido: calcularConstancia(dias).porcentaje,
    sesiones,
    metaDeSesiones: habitos.reduce((total, habito) => total + habito.metaSemanal, 0),
  };
}
