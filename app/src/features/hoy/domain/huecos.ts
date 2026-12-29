import type { Tramo } from '@/shared/bloques/bloque';

export const HUECO_MINIMO = 30;

const porInicio = (a: Tramo, b: Tramo) => a.inicio - b.inicio || a.fin - b.fin;

/** Ratos sin nada dentro de la ventana. Los tramos pueden venir en desorden o cruzados. */
export function huecosLibres(
  ocupados: readonly Tramo[],
  ventana: Tramo,
  minimo = HUECO_MINIMO,
): readonly Tramo[] {
  const huecos: Tramo[] = [];
  let desde = ventana.inicio;
  for (const { inicio, fin } of [...ocupados].sort(porInicio)) {
    const hasta = Math.min(inicio, ventana.fin);
    if (hasta - desde >= minimo) huecos.push({ inicio: desde, fin: hasta });
    desde = Math.max(desde, fin);
  }
  if (ventana.fin - desde >= minimo) huecos.push({ inicio: desde, fin: ventana.fin });
  return huecos;
}

export const seCruzan = (a: Tramo, b: Tramo): boolean => a.inicio < b.fin && b.inicio < a.fin;

/** Primer rato de esa duración dentro de la ventana, o `null` si no cabe. */
export function siguienteHueco(
  ocupados: readonly Tramo[],
  duracion: number,
  ventana: Tramo,
): Tramo | null {
  const inicio = huecosLibres(ocupados, ventana, duracion)[0]?.inicio;
  return inicio === undefined ? null : { inicio, fin: inicio + duracion };
}

/** Dónde poner un bloque otro día: a la misma hora si está libre; si no, en el primer rato que quepa. */
export function huecoParecido(
  ocupados: readonly Tramo[],
  tramo: Tramo,
  ventana: Tramo,
): Tramo | null {
  const cabe =
    tramo.inicio >= ventana.inicio &&
    tramo.fin <= ventana.fin &&
    !ocupados.some((ocupado) => seCruzan(ocupado, tramo));
  return cabe
    ? { inicio: tramo.inicio, fin: tramo.fin }
    : siguienteHueco(ocupados, tramo.fin - tramo.inicio, ventana);
}

type Ocupado = Tramo & {
  readonly id: string;
  /** Falso: ya se cerró, o es un evento de Google, que no se mueve desde aquí. */
  readonly movible: boolean;
};

export type Cruce<T extends Ocupado> = {
  readonly entre: readonly [T, T];
  /** Cuál mover y a dónde. `null`: ninguno se puede mover, o no cabe en lo que queda del día. */
  readonly propuesta: { readonly bloque: T; readonly a: Tramo } | null;
};

/**
 * Pares que se cruzan, con su propuesta (HU-HOY-11). Se mueve el que empieza más tarde de los que se puedan
 * mover, al siguiente hueco desde donde está. La app solo propone.
 */
export function buscarCruces<T extends Ocupado>(
  tramos: readonly T[],
  ventana: Tramo,
): readonly Cruce<T>[] {
  const orden = [...tramos].sort(porInicio);
  return orden.flatMap((primero, indice) =>
    orden
      .slice(indice + 1)
      .filter((segundo) => seCruzan(primero, segundo))
      .map((segundo): Cruce<T> => {
        const bloque = [segundo, primero].find(({ movible }) => movible);
        const a =
          bloque &&
          siguienteHueco(
            orden.filter(({ id }) => id !== bloque.id),
            bloque.fin - bloque.inicio,
            { inicio: Math.max(ventana.inicio, bloque.inicio), fin: ventana.fin },
          );
        return { entre: [primero, segundo], propuesta: bloque && a ? { bloque, a } : null };
      }),
  );
}
