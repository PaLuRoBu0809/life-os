import type { AreaConBloques } from '@/shared/areas/areas';
import type { Tramo } from '@/shared/bloques/bloque';
import type { BloqueDelDia, Sugerencia } from '@/shared/bloques/proveedor';

const PASO = 5;
/** Un bloque más corto que esto no se propone acortar. */
const MINIMO_PARA_ACORTAR = 30;
const PARTE_QUE_QUEDA = 0.6;

const duracion = ({ inicio, fin }: Tramo): number => fin - inicio;

const deMasLargoAMasCorto = <T extends Tramo>(bloques: readonly T[]): readonly T[] =>
  [...bloques].sort((a, b) => duracion(b) - duracion(a) || a.inicio - b.inicio);

export type Aligerar = {
  readonly acortar: { readonly bloque: BloqueDelDia; readonly a: Tramo } | null;
  readonly pasar: BloqueDelDia;
};

/** Con energía baja: acortar el bloque más largo o pasar el que le sigue a mañana. Solo propone (HU-HOY-02). */
export function sugerirAligerar(bloques: readonly BloqueDelDia[]): Aligerar | null {
  const [largo, siguiente] = deMasLargoAMasCorto(bloques);
  if (!largo) return null;
  const minutos = Math.round((duracion(largo) * PARTE_QUE_QUEDA) / PASO) * PASO;
  return {
    acortar:
      duracion(largo) > MINIMO_PARA_ACORTAR
        ? { bloque: largo, a: { inicio: largo.inicio, fin: largo.inicio + minutos } }
        : null,
    pasar: siguiente ?? largo,
  };
}

/** Mientras no haya metas que mirar (E19 en adelante), se propone el bloque más largo (HU-HOY-05). */
export const proponerFoco = (bloques: readonly BloqueDelDia[]): BloqueDelDia | null =>
  deMasLargoAMasCorto(bloques)[0] ?? null;

export function minutosPorArea(
  bloques: readonly BloqueDelDia[],
): readonly { readonly area: AreaConBloques; readonly minutos: number }[] {
  const suma = new Map<AreaConBloques, number>();
  for (const bloque of bloques) {
    suma.set(bloque.area, (suma.get(bloque.area) ?? 0) + duracion(bloque));
  }
  return [...suma].map(([area, minutos]) => ({ area, minutos }));
}

export const claveDe = ({ inicio, fin }: Tramo): string => `${inicio}-${fin}`;

type Decisiones = {
  /** Huecos que se dejan libres. */
  readonly libres: readonly string[];
  /** Cuántas veces se pidió otra idea en cada hueco. */
  readonly vueltas: Readonly<Record<string, number>>;
};

export type HuecoConIdea = {
  readonly hueco: Tramo;
  readonly idea: Sugerencia | null;
  /** Dónde quedaría la idea. */
  readonly tramo: Tramo | null;
  /** Hay más de una idea que cabe. */
  readonly hayOtra: boolean;
};

const enSuHora = ({ inicio, minutos }: Sugerencia, hueco: Tramo): boolean =>
  inicio !== undefined && inicio >= hueco.inicio && inicio + minutos <= hueco.fin;

/**
 * Una idea por hueco, en orden de prioridad y sin repetir (HU-HOY-04). Las sugerencias llegan ordenadas.
 * La que tiene hora de costumbre espera el hueco donde cabe a esa hora, si lo hay.
 */
export function repartirIdeas(
  huecos: readonly Tramo[],
  sugerencias: readonly Sugerencia[],
  { libres, vueltas }: Decisiones,
): readonly HuecoConIdea[] {
  const usadas = new Set<string>();
  const porLlenar = huecos.filter((hueco) => !libres.includes(claveDe(hueco)));
  return porLlenar.map((hueco) => {
    const caben = sugerencias.filter((idea) => {
      if (usadas.has(idea.id) || idea.minutos > duracion(hueco)) return false;
      const suHueco = porLlenar.find((otro) => enSuHora(idea, otro));
      return !suHueco || suHueco === hueco;
    });
    const idea = caben[(vueltas[claveDe(hueco)] ?? 0) % Math.max(1, caben.length)] ?? null;
    if (!idea) return { hueco, idea, tramo: null, hayOtra: false };
    usadas.add(idea.id);
    const inicio = enSuHora(idea, hueco) ? (idea.inicio ?? hueco.inicio) : hueco.inicio;
    return {
      hueco,
      idea,
      tramo: { inicio, fin: inicio + idea.minutos },
      hayOtra: caben.length > 1,
    };
  });
}
