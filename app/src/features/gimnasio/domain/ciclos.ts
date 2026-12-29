import type { DiaDeCiclo } from './ciclo';

export type ComoFueEntreno = 'hecho' | 'recuperado' | 'faltado' | 'pendiente';

export type CicloHecho = {
  readonly vuelta: number;
  readonly dias: readonly DiaDeCiclo[];
  readonly entrenos: readonly { readonly rutinaId: string; readonly comoFue: ComoFueEntreno }[];
  /** Hechos y recuperados (HU-GYM-20, criterio 4). */
  readonly cumplidos: number;
  readonly recuperados: number;
  /** Ya no queda ningún entreno por hacer. */
  readonly terminado: boolean;
  /** Se hizo de principio a fin y sin faltas. Uno empezado a la mitad no cuenta para la meta. */
  readonly completo: boolean;
};

/**
 * Los ciclos, del más viejo al actual. Cada entreno del ciclo cuenta una vez aunque se corriera de día: correr el
 * ciclo y hacerlo después, o recuperarlo en un descanso, es haberlo hecho (HU-GYM-18).
 */
export function agruparCiclos(dias: readonly DiaDeCiclo[], hoy: string): readonly CicloHecho[] {
  const recuperacion = new Map(
    dias.flatMap(({ recupera, estado, fecha }) =>
      recupera
        ? [[recupera, estado === 'hecho' ? 'recuperado' : fecha >= hoy ? 'pendiente' : null]]
        : [],
    ),
  );
  const comoFue = (iguales: readonly DiaDeCiclo[]): ComoFueEntreno => {
    if (iguales.some(({ estado }) => estado === 'hecho')) return 'hecho';
    const recuperados = iguales.map(({ fecha }) => recuperacion.get(fecha));
    if (recuperados.includes('recuperado')) return 'recuperado';
    const porHacer = iguales.some(({ fecha, estado }) => estado === 'previsto' && fecha >= hoy);
    return porHacer || recuperados.includes('pendiente') ? 'pendiente' : 'faltado';
  };

  const vueltas = [...new Set(dias.map(({ vuelta }) => vuelta))];
  return vueltas.map((vuelta) => {
    const suyos = dias.filter((dia) => dia.vuelta === vuelta);
    const pasos = [...new Set(suyos.map(({ orden }) => orden))];
    const entrenos = pasos.flatMap((orden) => {
      const iguales = suyos.filter(
        (dia) => dia.orden === orden && dia.rutinaId !== null && dia.recupera === null,
      );
      const rutinaId = iguales.at(-1)?.rutinaId;
      return rutinaId ? [{ rutinaId, comoFue: comoFue(iguales) }] : [];
    });
    const cuantos = (cual: ComoFueEntreno) =>
      entrenos.filter((entreno) => entreno.comoFue === cual).length;
    const recuperados = cuantos('recuperado');
    const cumplidos = cuantos('hecho') + recuperados;
    return {
      vuelta,
      dias: suyos,
      entrenos,
      cumplidos,
      recuperados,
      terminado: cuantos('pendiente') === 0,
      completo:
        entrenos.length > 0 &&
        cumplidos === entrenos.length &&
        pasos.length === suyos.at(-1)?.total,
    };
  });
}

/** Ciclos completos cuyo último entreno se hizo desde esa fecha. */
export const ciclosCompletosDesde = (ciclos: readonly CicloHecho[], desde: string): number =>
  ciclos.filter(
    ({ completo, dias }) =>
      completo && (dias.filter(({ estado }) => estado === 'hecho').at(-1)?.fecha ?? '') >= desde,
  ).length;

export type ColorDeDia = 'hecho' | 'recuperado' | 'faltado' | 'descanso' | 'pendiente';

/** Cómo se pinta un día en el mapa: la falta se ve el día que ocurrió, y más clara si se recuperó. */
export function colorDelDia(dia: DiaDeCiclo, dias: readonly DiaDeCiclo[], hoy: string): ColorDeDia {
  if (dia.rutinaId === null) return 'descanso';
  if (dia.estado === 'hecho') return 'hecho';
  if (dia.estado === 'previsto' && dia.fecha >= hoy) return 'pendiente';
  const recuperado = dias.some(
    ({ recupera, estado }) => recupera === dia.fecha && estado === 'hecho',
  );
  return recuperado ? 'recuperado' : 'faltado';
}

/** Cuántos ciclos muestran las pantallas de progreso. */
export const CICLOS_VISIBLES = 6;
