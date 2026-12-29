import type { Tramo } from '../bloques/bloque';

/** Alto de una hora en dp. Una hora supera el objetivo táctil mínimo de 44 (RNF-02). */
export const ALTO_HORA = 48;

/** Alto mínimo para que quepa el título de un bloque muy corto. */
export const ALTO_MINIMO_BLOQUE = 20;

const MINUTOS_HORA = 60;
const HORAS_DIA = 24;

export function minutosADp(minutos: number): number {
  'worklet';
  return (minutos / MINUTOS_HORA) * ALTO_HORA;
}

/** Un bloque se mueve y se estira de 5 en 5 minutos. */
export const PASO_MINUTOS = 5;

function alPaso(minuto: number): number {
  'worklet';
  return Math.round(minuto / PASO_MINUTOS) * PASO_MINUTOS;
}

/** Mueve un tramo lo que se arrastró, en dp, sin salir de los límites ni cambiar su duración. */
export function desplazarTramo(tramo: Tramo, dp: number, limites: Tramo): Tramo {
  'worklet';
  const duracion = tramo.fin - tramo.inicio;
  const deseado = alPaso(tramo.inicio + (dp / ALTO_HORA) * MINUTOS_HORA);
  const inicio = Math.max(limites.inicio, Math.min(deseado, limites.fin - duracion));
  return { inicio, fin: inicio + duracion };
}

/** Cambia el final de un tramo lo que se arrastró, en dp. Dura al menos un paso. */
export function estirarTramo(tramo: Tramo, dp: number, limites: Tramo): Tramo {
  'worklet';
  const deseado = alPaso(tramo.fin + (dp / ALTO_HORA) * MINUTOS_HORA);
  return {
    inicio: tramo.inicio,
    fin: Math.max(tramo.inicio + PASO_MINUTOS, Math.min(deseado, limites.fin)),
  };
}

/** "7 am", "7:30 am", "12 pm". Acepta minutos después de la medianoche siguiente. */
export function formatearHora(minutos: number): string {
  const total = Math.round(minutos);
  const hora = Math.floor(total / MINUTOS_HORA) % HORAS_DIA;
  const resto = total % MINUTOS_HORA;
  const enDoce = hora % 12 === 0 ? 12 : hora % 12;
  const minuto = resto === 0 ? '' : `:${String(resto).padStart(2, '0')}`;
  return `${enDoce}${minuto} ${hora < 12 ? 'am' : 'pm'}`;
}

export const formatearTramo = ({ inicio, fin }: Tramo): string =>
  `${formatearHora(inicio)} – ${formatearHora(fin)}`;

/** "45 min", "1 h", "1 h 30 min". */
export function formatearDuracion(minutos: number): string {
  const total = Math.round(minutos);
  const horas = Math.floor(total / MINUTOS_HORA);
  const resto = total % MINUTOS_HORA;
  if (horas === 0) return `${resto} min`;
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`;
}

/** Horas en punto que se rotulan entre `desde` y `hasta` (minutos). */
export function horasVisibles({ inicio, fin }: Tramo): readonly number[] {
  const primera = Math.ceil(inicio / MINUTOS_HORA);
  const ultima = Math.floor(fin / MINUTOS_HORA);
  return Array.from(
    { length: Math.max(0, ultima - primera + 1) },
    (_, i) => (primera + i) * MINUTOS_HORA,
  );
}

export type Posicion = { readonly arriba: number; readonly alto: number };

/** Dónde se dibuja un tramo. `null` si queda fuera de la ventana; si sobresale, se recorta. */
export function posicionDe(tramo: Tramo, ventana: Tramo, altoMinimo = 0): Posicion | null {
  const inicio = Math.max(tramo.inicio, ventana.inicio);
  const fin = Math.min(tramo.fin, ventana.fin);
  if (fin <= inicio) return null;
  return {
    arriba: minutosADp(inicio - ventana.inicio),
    alto: Math.max(altoMinimo, minutosADp(fin - inicio)),
  };
}

export type Carril = { readonly carril: number; readonly carriles: number };

/**
 * Reparte los tramos que se cruzan en columnas, para dibujarlos lado a lado.
 * Devuelve un carril por tramo, en el orden recibido. Tocarse (uno acaba cuando empieza el otro) no es cruzarse.
 */
export function repartirEnCarriles(tramos: readonly Tramo[]): readonly Carril[] {
  const orden = tramos
    .map((tramo, indice) => ({ tramo, indice }))
    .sort((a, b) => a.tramo.inicio - b.tramo.inicio || a.tramo.fin - b.tramo.fin);
  const resultado: Carril[] = tramos.map(() => ({ carril: 0, carriles: 1 }));

  let grupo: { readonly indice: number; readonly carril: number }[] = [];
  let finPorCarril: number[] = [];
  const cerrarGrupo = () => {
    for (const { indice, carril } of grupo) {
      resultado[indice] = { carril, carriles: finPorCarril.length };
    }
    grupo = [];
    finPorCarril = [];
  };

  for (const { tramo, indice } of orden) {
    if (finPorCarril.every((fin) => fin <= tramo.inicio)) cerrarGrupo();
    const libre = finPorCarril.findIndex((fin) => fin <= tramo.inicio);
    const carril = libre === -1 ? finPorCarril.length : libre;
    finPorCarril[carril] = tramo.fin;
    grupo.push({ indice, carril });
  }
  cerrarGrupo();
  return resultado;
}
