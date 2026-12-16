// Temporizador de descanso (HU-60, criterio 7): el tiempo sale de la marca de inicio, no de un contador.
// Si la pantalla se bloquea o la app pasa a segundo plano, al volver el cálculo sigue siendo correcto.

const MS_POR_SEGUNDO = 1000;

export const segundosTranscurridos = (inicioMs: number, ahoraMs: number): number =>
  Math.max(0, Math.floor((ahoraMs - inicioMs) / MS_POR_SEGUNDO));

/** Segundos que faltan; negativo si ya se pasó (se muestra "+0:12"). */
export const segundosRestantes = (inicioMs: number, duracionSegundos: number, ahoraMs: number): number =>
  duracionSegundos - segundosTranscurridos(inicioMs, ahoraMs);

/** 150 → "2:30"; −12 → "+0:12". */
export function formatearSegundos(segundos: number): string {
  const absolutos = Math.abs(segundos);
  const minutos = Math.floor(absolutos / 60);
  const resto = String(absolutos % 60).padStart(2, '0');
  return `${segundos < 0 ? '+' : ''}${minutos}:${resto}`;
}
