// Vista de mindset (HU-70, spec 009). Puro. "Rendimiento" de un día = % de los otros hábitos que tocaban y se
// cumplieron (P-30); la relación con la energía solo se muestra con 8 pares o más.
import { FUERZAS_DE_RELACION, calcularRelacion, esquemaDatosBienestar, promedioBienestar, type DatosBienestar, type EstadoCheckIn, type Relacion } from '@/features/tipos';
import { estaEntre, sumarDias } from '@/shared/fechas.ts';
import { diasDelHabito, type HabitoParaConstancia } from './constancia.ts';

export const DIAS_DE_MINDSET = 28;

const VALOR_DEL_ESTADO: Readonly<Record<EstadoCheckIn, number>> = { HECHO: 1, PARCIAL: 0.5, NO_HECHO: 0 };

export interface HabitoParaMindset extends HabitoParaConstancia {
  readonly id: string;
  readonly tipo: string;
}

export interface RegistroParaMindset {
  readonly habitoId: string;
  readonly fecha: string;
  readonly estado: EstadoCheckIn;
  readonly datos: unknown;
}

export interface RegistroDeBienestar {
  readonly fecha: string;
  readonly datos: DatosBienestar;
}

export interface ResumenMindset {
  readonly registros: readonly RegistroDeBienestar[];
  readonly promedios: { readonly animo: number | null; readonly energia: number | null; readonly enfoque: number | null; readonly horasDeSueno: number | null };
  /** null: "Aún no hay datos suficientes". */
  readonly relacion: Relacion | null;
}

/** % (0–100) de los hábitos (no Bienestar) que tocaban `fecha` y se cumplieron; null si ninguno tocaba. */
export function rendimientoDelDia(habitos: readonly HabitoParaMindset[], registros: readonly RegistroParaMindset[], fecha: string): number | null {
  const valores = habitos
    .filter((habito) => habito.tipo !== 'BIENESTAR')
    .flatMap((habito) => {
      const [estado] = diasDelHabito(habito, registros.filter((registro) => registro.habitoId === habito.id), sumarDias(fecha, 1), 2);
      if (estado === 'NO_TOCA' || estado === undefined) return [];
      return [estado === null ? 0 : VALOR_DEL_ESTADO[estado]];
    });
  if (valores.length === 0) return null;
  return Math.round((valores.reduce((total, valor) => total + valor, 0) / valores.length) * 100);
}

/** Registros de mindset, promedios de 7 días y relación energía–rendimiento de 28 días (sin contar hoy). */
export function resumenMindset(habitos: readonly HabitoParaMindset[], registros: readonly RegistroParaMindset[], hoy: string): ResumenMindset {
  const deBienestar = new Set(habitos.filter((habito) => habito.tipo === 'BIENESTAR').map((habito) => habito.id));
  const mindset: readonly RegistroDeBienestar[] = registros
    .filter((registro) => deBienestar.has(registro.habitoId) && estaEntre(registro.fecha, sumarDias(hoy, 1 - DIAS_DE_MINDSET), hoy))
    .flatMap((registro) => {
      const datos = esquemaDatosBienestar.safeParse(registro.datos).data;
      return datos ? [{ fecha: registro.fecha, datos }] : [];
    })
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  const semana = mindset.filter((registro) => registro.fecha >= sumarDias(hoy, -6));
  const de = (campo: 'animo' | 'energia' | 'enfoque' | 'horasDeSueno') => promedioBienestar(semana.flatMap((registro) => registro.datos[campo] ?? []));

  // Hoy no cuenta: el día no ha terminado y faltarían hábitos por registrar.
  const pares = mindset.filter((registro) => registro.fecha < hoy).flatMap((registro) => {
    const rendimiento = rendimientoDelDia(habitos, registros, registro.fecha);
    return registro.datos.energia === undefined || rendimiento === null ? [] : [[registro.datos.energia, rendimiento] as const];
  });

  return {
    registros: mindset,
    promedios: { animo: de('animo'), energia: de('energia'), enfoque: de('enfoque'), horasDeSueno: de('horasDeSueno') },
    relacion: calcularRelacion(pares),
  };
}

const numero = (valor: number): string => valor.toLocaleString('es-CO', { maximumFractionDigits: 2 });

const TEXTO_DE_FUERZA = {
  [FUERZAS_DE_RELACION.FUERTE]: 'clara',
  [FUERZAS_DE_RELACION.MODERADA]: 'moderada',
  [FUERZAS_DE_RELACION.DEBIL]: 'débil',
} as const;

/** Frase neutra de la relación: describe, no diagnostica. */
export function describirRelacion(relacion: Relacion): string {
  if (relacion.fuerza === FUERZAS_DE_RELACION.DEBIL) return `Por ahora tu energía y lo que cumples no se mueven juntos (r = ${numero(relacion.r)}, ${relacion.pares} días).`;
  const sentido = relacion.r > 0 ? 'los días con más energía cumples más hábitos' : 'los días con más energía cumples menos hábitos';
  return `Relación ${TEXTO_DE_FUERZA[relacion.fuerza]}: ${sentido} (r = ${numero(relacion.r)}, ${relacion.pares} días).`;
}
