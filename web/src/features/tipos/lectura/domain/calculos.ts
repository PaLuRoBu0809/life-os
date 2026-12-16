// Cálculos de Lectura (HU-30, 31, 69; vectores-lectura.json). Puros.
import { diasEntre } from '@/shared/fechas.ts';
import { esSesion } from '../../domain/comunes.ts';
import type { CheckInDelTipo } from '../../domain/contrato.ts';
import type { Libro, SesionDeLibro } from './libro.ts';
import type { DatosLectura } from './tipo.ts';

export const DIAS_PARA_LIBRO_ESTANCADO = 14;

/** % leído, entero de 0 a 100 (HU-30: 80 de 320 → 25). */
export function porcentajeLeido(paginaActual: number, paginasTotal: number): number {
  if (paginasTotal <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((paginaActual / paginasTotal) * 100)));
}

/** Página a la que llegó la sesión más reciente, o 0 si no hay sesiones. */
export const paginaActual = (sesiones: readonly Pick<SesionDeLibro, 'fecha' | 'paginaFinal'>[]): number =>
  sesiones.reduce<{ fecha: string; pagina: number }>(
    (ultima, sesion) => (sesion.fecha >= ultima.fecha ? { fecha: sesion.fecha, pagina: sesion.paginaFinal } : ultima),
    { fecha: '', pagina: 0 },
  ).pagina;

/** Página de la última sesión anterior a `fecha` (la sesión del mismo día se está editando). */
export const paginaAnterior = (sesiones: readonly Pick<SesionDeLibro, 'fecha' | 'paginaFinal'>[], fecha: string): number =>
  paginaActual(sesiones.filter((sesion) => sesion.fecha < fecha));

/** Error en español o null (HU-31: la página final no puede ser menor que la anterior). */
export function validarPaginaFinal(paginaFinal: number, anterior: number, paginasTotal: number): string | null {
  if (!Number.isInteger(paginaFinal) || paginaFinal < 0) return 'Escribe la página en la que quedaste';
  if (paginaFinal < anterior) return `La página final no puede ser menor que la anterior (${anterior})`;
  if (paginaFinal > paginasTotal) return `El libro tiene ${paginasTotal} páginas`;
  return null;
}

/** Ideas clave del libro en orden de lectura (HU-69). */
export const ideasPorCapitulo = (libro: Pick<Libro, 'sesiones'>): readonly SesionDeLibro[] =>
  [...libro.sesiones].filter((sesion) => sesion.ideaClave !== null).sort((a, b) => a.fecha.localeCompare(b.fecha));

/**
 * Libros que tienen sesiones y llevan al menos 14 días sin una, sin estar terminados en su última sesión.
 * Se calcula desde los check-ins del hábito (datos del tipo), sin leer la tabla `libro`.
 */
export function librosEstancados(checkIns: readonly CheckInDelTipo<DatosLectura>[], hoy: string): readonly string[] {
  const ultimas = new Map<string, { readonly fecha: string; readonly terminado: boolean }>();
  for (const checkIn of checkIns) {
    if (!esSesion(checkIn) || checkIn.datos === null || checkIn.fecha > hoy) continue;
    const anterior = ultimas.get(checkIn.datos.libroId);
    if (anterior && anterior.fecha > checkIn.fecha) continue;
    ultimas.set(checkIn.datos.libroId, { fecha: checkIn.fecha, terminado: checkIn.datos.libroTerminado });
  }
  return [...ultimas.entries()]
    .filter(([, ultima]) => !ultima.terminado && diasEntre(ultima.fecha, hoy) >= DIAS_PARA_LIBRO_ESTANCADO)
    .map(([libroId]) => libroId);
}
