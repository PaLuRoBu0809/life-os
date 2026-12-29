import { diaEn, siguientePosicion, type DiaDeCiclo, type Paso } from './ciclo';

/** Un día del ciclo que tenía entreno, ya pasó y no se hizo ni se decidió qué hacer con él. */
export type Falta = DiaDeCiclo & { readonly rutinaId: string };

const conRutina = (dia: DiaDeCiclo): dia is Falta => dia.rutinaId !== null;

/**
 * Las faltas sin decidir justo antes de `hoy`, en orden (HU-GYM-17). Se detiene en lo último que se hizo o se
 * decidió, y donde la persona rehízo el ciclo: ahí ya dijo desde dónde seguir.
 */
export function buscarFaltas(
  pasos: readonly Paso[],
  dias: readonly DiaDeCiclo[],
  hoy: string,
): readonly Falta[] {
  const actual = dias.find(({ fecha }) => fecha === hoy);
  if (actual?.estado !== 'previsto') return [];
  const faltas: Falta[] = [];
  let despues = actual;
  for (const dia of dias.filter(({ fecha }) => fecha < hoy).reverse()) {
    const sigue = siguientePosicion(dia, dia.total);
    const seguido = sigue.vuelta === despues.vuelta && sigue.orden === despues.orden;
    if (dia.estado !== 'previsto' || dia.total !== pasos.length || !seguido) break;
    if (conRutina(dia)) faltas.unshift(dia);
    despues = dia;
  }
  return faltas;
}

/** `antes`: lo que quedó sin hacer. `hoy`: el entreno de hoy, que se quita (HU-HOY-10, criterio 3). */
export type CualFalta = 'antes' | 'hoy';

/** Las faltas por decidir y los días del ciclo desde que se retoma. `null`: no hay nada que decidir. */
export function porDecidir(
  cual: CualFalta,
  pasos: readonly Paso[],
  dias: readonly DiaDeCiclo[],
  hoy: string,
): { readonly faltas: readonly Falta[]; readonly siguientes: readonly DiaDeCiclo[] } | null {
  if (cual === 'antes') {
    const faltas = buscarFaltas(pasos, dias, hoy);
    if (faltas.length === 0) return null;
    return { faltas, siguientes: dias.filter(({ fecha }) => fecha >= hoy) };
  }
  const dia = dias.find(({ fecha }) => fecha === hoy);
  if (dia?.estado !== 'previsto' || !conRutina(dia)) return null;
  return { faltas: [dia], siguientes: dias.filter(({ fecha }) => fecha > hoy) };
}

export const OPCIONES_DE_FALTA = ['correr', 'recuperar', 'saltar'] as const;
export type OpcionDeFalta = (typeof OPCIONES_DE_FALTA)[number];

/** Cuántos días por delante se busca un descanso para recuperar. */
const DIAS_PARA_RECUPERAR = 7;

export type Plan = {
  /** Días pasados con su nuevo estado. */
  readonly pasados: readonly DiaDeCiclo[];
  /** Días que quedan fijados desde donde se retoma. */
  readonly fijados: readonly DiaDeCiclo[];
};

/**
 * Qué días cambian con cada opción. `siguientes`: los del ciclo desde el día en que se retoma. `null`: esa opción
 * no se puede.
 */
export function planearFalta(
  opcion: OpcionDeFalta,
  pasos: readonly Paso[],
  faltas: readonly Falta[],
  siguientes: readonly DiaDeCiclo[],
): Plan | null {
  const [primera] = faltas;
  const [dia] = siguientes;
  if (!primera || !dia) return null;
  switch (opcion) {
    case 'saltar':
      return { pasados: faltas.map((falta) => ({ ...falta, estado: 'saltado' })), fijados: [] };
    case 'correr': {
      const { vuelta, orden, rutinaId } = primera;
      return {
        pasados: faltas.map((falta) => ({ ...falta, estado: 'faltado' })),
        fijados: [{ ...diaEn(pasos, dia.fecha, { vuelta, orden }), rutinaId }],
      };
    }
    case 'recuperar': {
      if (faltas.length > 1) return null;
      const descanso = siguientes
        .slice(0, DIAS_PARA_RECUPERAR)
        .findIndex(({ rutinaId }) => rutinaId === null);
      if (descanso < 0) return null;
      // Los entrenos de antes del descanso se corren un día; del descanso en adelante todo queda igual.
      return {
        pasados: [{ ...primera, estado: 'faltado' }],
        fijados: siguientes.slice(0, descanso + 1).map((otro, i) => ({
          ...otro,
          rutinaId: siguientes[i - 1]?.rutinaId ?? primera.rutinaId,
          recupera: i === 0 ? primera.fecha : null,
        })),
      };
    }
  }
}

const FALTAS_PARA_RETOMAR = 3;

export type MotivoDeSugerida = 'varias' | 'energia' | 'descanso' | 'entreno';

/** Cuál se sugiere y por qué (HU-GYM-17, criterios 2 a 5). */
export function sugerirParaFalta(
  faltas: readonly Falta[],
  siguiente: DiaDeCiclo,
  energiaBaja: boolean,
): { readonly opcion: OpcionDeFalta; readonly motivo: MotivoDeSugerida } {
  if (faltas.length >= FALTAS_PARA_RETOMAR) return { opcion: 'correr', motivo: 'varias' };
  if (energiaBaja) return { opcion: 'saltar', motivo: 'energia' };
  if (faltas.length === 1 && siguiente.rutinaId === null) {
    return { opcion: 'recuperar', motivo: 'descanso' };
  }
  return { opcion: 'correr', motivo: 'entreno' };
}

/** Los dos últimos entrenos no se hicieron, y hoy hay otro (HU-GYM-18, criterio 3). Recuperar cuenta como hacerlo. */
export function vanDosFaltasSeguidas(dias: readonly DiaDeCiclo[], hoy: string): boolean {
  const actual = dias.find(({ fecha }) => fecha === hoy);
  if (!actual || actual.estado !== 'previsto' || actual.rutinaId === null) return false;
  const recuperadas = new Set(
    dias.flatMap(({ estado, recupera }) => (estado === 'hecho' && recupera ? [recupera] : [])),
  );
  const ultimos = dias.filter((dia) => dia.fecha < hoy && dia.rutinaId !== null).slice(-2);
  return (
    ultimos.length === 2 &&
    ultimos.every(({ fecha, estado }) => estado !== 'hecho' && !recuperadas.has(fecha))
  );
}
