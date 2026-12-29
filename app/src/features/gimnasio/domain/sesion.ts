import {
  calcularCambio,
  calcularVolumen,
  mejorSerie,
  mejorUnoRm,
  resultadoDelEjercicio,
  type Marca,
} from './calculos';
import type { Ejercicio } from './ejercicio';

export type SerieHecha = Marca & {
  readonly id: string;
  readonly hechaEn: string;
  /** Segundos hasta la siguiente. `null`: fue la última o pasó más de una hora. */
  readonly descanso: number | null;
};

export type EjercicioEnSesion = {
  readonly ejercicio: Ejercicio;
  /** Cuántas series estaban previstas. */
  readonly previstas: number;
  readonly terminado: boolean;
  readonly objetivo: Marca | null;
  /** Lo que se dejó para la próxima vez. */
  readonly proximo: Marca | null;
  readonly series: readonly SerieHecha[];
  /** La última vez que se hizo, en cualquier rutina. */
  readonly anterior: { readonly fecha: string; readonly series: readonly Marca[] } | null;
  /** El mejor 1RM antes de esta sesión. */
  readonly marca: number | null;
};

export const estaHecho = ({ terminado, series }: EjercicioEnSesion): boolean =>
  terminado && series.length > 0;

/** El que ya se empezó o, si ninguno, el primero pendiente (HU-GYM-10, criterio 2). */
export function elQueSigue(
  ejercicios: readonly EjercicioEnSesion[],
  menos?: string,
): EjercicioEnSesion | null {
  const pendientes = ejercicios.filter((uno) => !estaHecho(uno) && uno.ejercicio.id !== menos);
  return pendientes.find(({ series }) => series.length > 0) ?? pendientes[0] ?? null;
}

/** Con qué se llena la siguiente serie (HU-GYM-11, criterio 1). `null`: nunca lo ha hecho. */
export const precargar = ({ objetivo, anterior, series }: EjercicioEnSesion): Marca | null =>
  objetivo ?? mejorSerie(anterior?.series ?? []) ?? series.at(-1) ?? null;

export type Record1RM = {
  readonly ejercicioId: string;
  readonly nombre: string;
  readonly unoRm: number;
  readonly antes: number;
};

/** Superó su mejor 1RM. La primera vez no es récord: no hay marca que superar. */
export function buscarRecord({ ejercicio, series, marca }: EjercicioEnSesion): Record1RM | null {
  const mejor = mejorUnoRm(series);
  if (!mejor || marca === null || mejor.unoRm <= marca) return null;
  return { ejercicioId: ejercicio.id, nombre: ejercicio.nombre, unoRm: mejor.unoRm, antes: marca };
}

/** La marca del día: el récord que más subió o, sin récords, el 1RM más alto. `null`: nada da 1RM. */
export function mejorMarca(
  ejercicios: readonly EjercicioEnSesion[],
): { readonly nombre: string; readonly unoRm: number; readonly esRecord: boolean } | null {
  const [record] = ejercicios
    .map(buscarRecord)
    .filter((uno) => uno !== null)
    .sort((a, b) => b.unoRm / b.antes - a.unoRm / a.antes);
  if (record) return { nombre: record.nombre, unoRm: record.unoRm, esRecord: true };
  const [mejor] = ejercicios
    .map(({ ejercicio, series }) => ({
      nombre: ejercicio.nombre,
      unoRm: mejorUnoRm(series)?.unoRm ?? 0,
      esRecord: false,
    }))
    .filter(({ unoRm }) => unoRm > 0)
    .sort((a, b) => b.unoRm - a.unoRm);
  return mejor ?? null;
}

export type ResumenDeSesion = {
  readonly hechos: number;
  readonly total: number;
  readonly volumen: number;
  /** En %, solo con los ejercicios que tienen con qué compararse. */
  readonly cambio: number | null;
  readonly objetivos: { readonly cumplidos: number; readonly de: number };
  readonly records: readonly Record1RM[];
};

/**
 * Los números de la sesión (HU-GYM-10 y 16). El cambio de volumen compara cada ejercicio con su última vez: así
 * a media sesión no parece que falte.
 */
export function resumirSesion(
  ejercicios: readonly EjercicioEnSesion[],
  enCurso: boolean,
): ResumenDeSesion {
  const conSeries = ejercicios.filter(({ series }) => series.length > 0);
  const hechos = enCurso ? conSeries.filter(estaHecho) : conSeries;
  const comparables = hechos.filter(({ anterior }) => anterior !== null);
  const resultados = hechos
    .map(({ series, objetivo }) => resultadoDelEjercicio(series, objetivo))
    .filter((resultado) => resultado !== null);
  return {
    hechos: hechos.length,
    total: ejercicios.length,
    volumen: calcularVolumen(conSeries.flatMap(({ series }) => series)),
    cambio: calcularCambio(
      calcularVolumen(comparables.flatMap(({ series }) => series)),
      calcularVolumen(comparables.flatMap(({ anterior }) => anterior?.series ?? [])),
    ),
    objetivos: {
      cumplidos: resultados.filter((resultado) => resultado >= 0).length,
      de: resultados.length,
    },
    records: conSeries.map(buscarRecord).filter((record) => record !== null),
  };
}

/** Qué cambió frente a la rutina (HU-GYM-10, criterio 4). */
export function compararConRutina(
  enSesion: readonly string[],
  enRutina: readonly string[],
): { readonly agregados: readonly string[]; readonly quitados: readonly string[] } {
  return {
    agregados: enSesion.filter((id) => !enRutina.includes(id)),
    quitados: enRutina.filter((id) => !enSesion.includes(id)),
  };
}

/** Después de tanto sin otra serie, ya no se estaba descansando. */
export const DESCANSO_MAXIMO = 3600;

/** Segundos desde la serie anterior. `null`: pasó más de una hora. */
export function medirDescanso(desde: string, hasta: Date): number | null {
  const segundos = Math.max(0, Math.round((hasta.getTime() - Date.parse(desde)) / 1000));
  return segundos <= DESCANSO_MAXIMO ? segundos : null;
}

const MS_DESPUES_DE_LA_ULTIMA = 30 * 60_000;

/** Ahora, salvo que se haya olvidado cerrarla: entonces, media hora después de la última serie. */
export const finDeSesion = (ultimaSerie: string, ahora: Date): Date =>
  new Date(Math.min(ahora.getTime(), Date.parse(ultimaSerie) + MS_DESPUES_DE_LA_ULTIMA));
