// Sesión de gimnasio en curso (spec 005). Estado puro: la aplicación lo persiste en el teléfono
// para no perder nada sin conexión, y lo envía completo a `guardar_sesion_fuerza` al terminar.
import { segundosTranscurridos } from './descanso.ts';
import type { SerieBase } from './calculos.ts';
import type { Plan } from './plan.ts';

export interface SerieRegistrada extends SerieBase {
  readonly id: string;
  /** Descanso real antes de esta serie (desde la serie anterior de la sesión). */
  readonly descansoSegundos: number | null;
}

export interface DescansoEnCurso {
  readonly ejercicioId: string;
  readonly inicioMs: number;
  readonly duracionSegundos: number;
}

export interface SesionEnCurso {
  readonly habitoId: string;
  readonly rutinaId: string;
  readonly fecha: string;
  readonly inicioMs: number;
  readonly series: Readonly<Record<string, readonly SerieRegistrada[]>>;
  /** Propuestas que la persona convirtió en el plan de hoy con un toque (criterio 4). */
  readonly planesDeHoy: Readonly<Record<string, Plan>>;
  readonly descanso: DescansoEnCurso | null;
  readonly ultimaSerieMs: number | null;
}

export const iniciarSesion = (habitoId: string, rutinaId: string, fecha: string, ahoraMs: number): SesionEnCurso => ({
  habitoId,
  rutinaId,
  fecha,
  inicioMs: ahoraMs,
  series: {},
  planesDeHoy: {},
  descanso: null,
  ultimaSerieMs: null,
});

/** Guarda una serie, anota el descanso real que la precedió e inicia el descanso del ejercicio (criterio 6). */
export function registrarSerie(
  sesion: SesionEnCurso,
  ejercicioId: string,
  serie: SerieBase & { readonly id: string },
  descansoDelEjercicioSegundos: number,
  ahoraMs: number,
): SesionEnCurso {
  const descansoSegundos = sesion.ultimaSerieMs === null ? null : segundosTranscurridos(sesion.ultimaSerieMs, ahoraMs);
  return {
    ...sesion,
    series: { ...sesion.series, [ejercicioId]: [...(sesion.series[ejercicioId] ?? []), { ...serie, descansoSegundos }] },
    descanso: { ejercicioId, inicioMs: ahoraMs, duracionSegundos: descansoDelEjercicioSegundos },
    ultimaSerieMs: ahoraMs,
  };
}

export function quitarSerie(sesion: SesionEnCurso, ejercicioId: string, serieId: string): SesionEnCurso {
  return { ...sesion, series: { ...sesion.series, [ejercicioId]: (sesion.series[ejercicioId] ?? []).filter((serie) => serie.id !== serieId) } };
}

export const adoptarPlanDeHoy = (sesion: SesionEnCurso, ejercicioId: string, plan: Plan): SesionEnCurso => ({
  ...sesion,
  planesDeHoy: { ...sesion.planesDeHoy, [ejercicioId]: plan },
});

export const terminarDescanso = (sesion: SesionEnCurso): SesionEnCurso => ({ ...sesion, descanso: null });

export const duracionEnMinutos = (sesion: SesionEnCurso, ahoraMs: number): number => Math.round(segundosTranscurridos(sesion.inicioMs, ahoraMs) / 60);

export const totalDeSeries = (sesion: SesionEnCurso): number => Object.values(sesion.series).reduce((total, series) => total + series.length, 0);

/** Lo que la persona decide en el resumen. */
export interface CierreDeSesion {
  readonly energia: number | null;
  /** RPE de la sesión (1–10): va a `check_in.esfuerzo`. */
  readonly esfuerzo: number | null;
  readonly nota: string;
  /** Plan confirmado para la próxima sesión por ejercicio; sin entrada = sin plan (criterio 13). */
  readonly planesConfirmados: Readonly<Record<string, Plan & { readonly origen: 'USUARIO' | 'PROPUESTA_CONFIRMADA' }>>;
  /** Ids de los planes vigentes que se usaron hoy. */
  readonly planesUsados: readonly string[];
}

/** Cuerpo de `guardar_sesion_fuerza` (spec 005, P-09: datos = { rutinaId, duracionMinutos }). */
export function construirSesionPorGuardar(sesion: SesionEnCurso, cierre: CierreDeSesion, ahoraMs: number, checkInId: string | null) {
  const series = Object.entries(sesion.series).flatMap(([ejercicioId, deEjercicio]) =>
    deEjercicio.map((serie, orden) => ({
      id: serie.id,
      ejercicioId,
      orden,
      pesoKg: serie.pesoKg,
      repeticiones: serie.repeticiones,
      rir: serie.rir,
      descansoSegundos: serie.descansoSegundos,
    })),
  );
  return {
    checkInId,
    habitoId: sesion.habitoId,
    fecha: sesion.fecha,
    nivel: 'PROFUNDO',
    estado: 'HECHO',
    energia: cierre.energia,
    esfuerzo: cierre.esfuerzo,
    reflexion: { nota: cierre.nota.trim(), comoFue: '', porQue: '', ajuste: '', condicionales: {} },
    datos: { rutinaId: sesion.rutinaId, duracionMinutos: duracionEnMinutos(sesion, ahoraMs) },
    series,
    planesUsados: [...cierre.planesUsados],
    planesNuevos: Object.entries(cierre.planesConfirmados).map(([ejercicioId, plan]) => ({
      ejercicioId,
      pesoKg: plan.pesoKg,
      repeticiones: plan.repeticiones,
      origen: plan.origen,
    })),
  } as const;
}

export type SesionPorGuardar = ReturnType<typeof construirSesionPorGuardar>;
