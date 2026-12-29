import type { EstadoBloque, Tramo } from '@/shared/bloques/bloque';

const MEDIANOCHE = 24 * 60;
const HORA = 60;
/** Mientras no ponga su hora de despertar. */
const INICIO_SIN_HORARIO = 6 * 60;
/** Un bloque nuevo empieza en 5 en 5 minutos. */
const PASO_MINUTOS = 5;

const redondearArriba = (minuto: number): number => Math.ceil(minuto / PASO_MINUTOS) * PASO_MINUTOS;
const redondearAbajo = (minuto: number): number => Math.floor(minuto / PASO_MINUTOS) * PASO_MINUTOS;

/** Parte del día que se dibuja. Se estira para que ningún bloque ni la hora actual queden fuera. */
export function ventanaDelDia(
  despertar: number | null,
  bloques: readonly Tramo[],
  ahora?: number,
): Tramo {
  const inicios = bloques.map(({ inicio }) => inicio);
  const primero = Math.min(despertar ?? INICIO_SIN_HORARIO, ahora ?? MEDIANOCHE, ...inicios);
  return {
    inicio: Math.max(0, Math.floor(primero / HORA) * HORA),
    fin: Math.max(MEDIANOCHE, ...bloques.map(({ fin }) => fin)),
  };
}

/** Desde cuándo y hasta cuándo se puede poner algo: de ahora a la hora de cierre. */
export const tiempoUtil = (despertar: number | null, cierre: number, ahora: number): Tramo => ({
  inicio: Math.max(despertar ?? 0, redondearArriba(ahora)),
  fin: cierre,
});

/** Horas en que se propone algo en un día que aún no empieza. */
export const jornada = (despertar: number | null, cierre: number): Tramo => ({
  inicio: despertar ?? INICIO_SIN_HORARIO,
  fin: cierre,
});

const DURACION_REGISTRO = 30;
/** Lo que se propone al registrar algo ya hecho: la última media hora (HU-HOY-12). */
export function ratoReciente(ahora: number): Tramo {
  const fin = Math.max(PASO_MINUTOS, redondearAbajo(ahora));
  return { inicio: Math.max(0, fin - DURACION_REGISTRO), fin };
}

const ABIERTOS: readonly EstadoBloque[] = ['planeado', 'en_curso'];
export const estaAbierto = (estado: EstadoBloque): boolean => ABIERTOS.includes(estado);

/** "No lo hice" también cierra el bloque: queda planeado y no cumplido. */
export const CIERRES = ['hecho', 'parcial', 'no_hecho'] as const;
export type Cierre = (typeof CIERRES)[number];

export const NOMBRE_CIERRE: Readonly<Record<Cierre, string>> = {
  hecho: 'Hecho',
  parcial: 'En parte',
  no_hecho: 'No lo hice',
};
