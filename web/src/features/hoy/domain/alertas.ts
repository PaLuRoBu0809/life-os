// La alerta del día (HU-06, P-12) con contracts/vectores-alertas.json.
import { evaluarAlertas, registroDeTipos } from '@/features/tipos';
import { checkInsDelTipo, type CheckInDeHoy, type HabitoDeHoy } from './kpis.ts';

export interface AlertaCandidata {
  readonly mensaje: string;
  readonly prioridad: number;
  /** Fecha del registro más reciente del hábito que la dispara. */
  readonly ultimoRegistro: string | null;
  readonly habitoId?: string;
}

/** Gana la mayor prioridad; empate: el registro más reciente; si no, la primera. */
export function elegirAlerta<T extends AlertaCandidata>(alertas: readonly T[]): T | null {
  return alertas.reduce<T | null>((ganadora, alerta) => {
    if (!ganadora) return alerta;
    if (alerta.prioridad !== ganadora.prioridad) return alerta.prioridad > ganadora.prioridad ? alerta : ganadora;
    return (alerta.ultimoRegistro ?? '') > (ganadora.ultimoRegistro ?? '') ? alerta : ganadora;
  }, null);
}

/** Todas las alertas de los tipos para los hábitos dados. */
export function alertasDeHabitos(habitos: readonly HabitoDeHoy[], checkIns: readonly CheckInDeHoy[], hoy: string): readonly AlertaCandidata[] {
  return habitos.flatMap((habito) => {
    const modulo = registroDeTipos.obtenerTipo(habito.tipo).modulo;
    const config = modulo?.esquemaConfig.safeParse(habito.config);
    if (!modulo || !config?.success) return [];
    const delTipo = checkInsDelTipo(habito, checkIns).filter((checkIn) => checkIn.fecha <= hoy);
    const ultimoRegistro = delTipo.reduce<string | null>((ultima, checkIn) => (ultima === null || checkIn.fecha > ultima ? checkIn.fecha : ultima), null);
    return evaluarAlertas(modulo.reglasDeAlerta, { checkIns: delTipo, config: config.data, hoy, metaSemanal: habito.metaSemanal }).map((alerta) => ({
      ...alerta,
      ultimoRegistro,
      habitoId: habito.id,
    }));
  });
}
