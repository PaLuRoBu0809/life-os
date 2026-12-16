import { useAreas } from '@/features/areas';
import { useCheckInsDeRango } from '@/features/check-in';
import { configDelHabito, fraseDelPlan, useHabitos, type Habito } from '@/features/habitos';
import { constanciaDelHabito, type Constancia } from '@/features/progreso';
import { sumarDias } from '@/shared/fechas.ts';
import { alertasDeHabitos, elegirAlerta, type AlertaCandidata } from '../domain/alertas.ts';
import { kpisDeHoy, type CheckInDeHoy, type HabitoDeHoy, type KpiDeHoy } from '../domain/kpis.ts';
import { kpisDeLaSemana, mapaDeCalor, type FilaDelMapa, type KpisDeLaSemana } from '../domain/semana.ts';

/** Días de check-ins que lee Hoy: el periodo mensual de Personalizado (30) más la semana anterior. */
export const DIAS_QUE_LEE_HOY = 40;

export const aHabitoDeHoy = (habito: Habito): HabitoDeHoy => ({
  id: habito.id,
  areaId: habito.areaId,
  tipo: habito.tipo,
  frase: fraseDelPlan(habito),
  dias: habito.dias,
  hora: habito.hora,
  creadoEn: habito.creadoEn,
  metaSemanal: habito.meta.valor,
  config: configDelHabito(habito),
});

export interface ResumenDeHoy {
  readonly kpis: readonly KpiDeHoy[];
  readonly alerta: AlertaCandidata | null;
  readonly constancias: ReadonlyMap<string, Constancia>;
  readonly mapa: readonly FilaDelMapa[];
  readonly semana: KpisDeLaSemana;
}

/** Todo lo que calcula Hoy, desde la caché de hábitos, áreas y check-ins (RNF-05). */
export function useHoy(userId: string, hoy: string) {
  const habitos = useHabitos(userId);
  const areas = useAreas(userId);
  const checkIns = useCheckInsDeRango(userId, sumarDias(hoy, 1 - DIAS_QUE_LEE_HOY), hoy);

  let resumen: ResumenDeHoy | undefined;
  if (habitos.data && checkIns.data) {
    const deHoy = habitos.data.map(aHabitoDeHoy);
    const registros: readonly CheckInDeHoy[] = checkIns.data;
    resumen = {
      kpis: kpisDeHoy(deHoy, registros, hoy),
      alerta: elegirAlerta(alertasDeHabitos(deHoy, registros, hoy)),
      constancias: new Map(deHoy.map((habito) => [habito.id, constanciaDelHabito(habito, registros.filter((registro) => registro.habitoId === habito.id), hoy)] as const)),
      mapa: mapaDeCalor((areas.data ?? []).map((area) => area.id), deHoy, registros, hoy),
      semana: kpisDeLaSemana(deHoy, registros, hoy),
    };
  }
  return { resumen, areas: areas.data ?? [], cargando: habitos.isPending || checkIns.isPending, error: habitos.isError || checkIns.isError };
}
