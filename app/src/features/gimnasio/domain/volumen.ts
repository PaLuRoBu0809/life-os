import { calcularVolumen, esEfectiva, type Marca } from './calculos';
import type { Grupo } from './ejercicio';

export type SerieDeCiclo = Marca & {
  readonly sesionId: string;
  readonly rutinaId: string | null;
  readonly ejercicioId: string;
  readonly nombre: string;
  readonly grupo: Grupo;
  readonly secundario: Grupo | null;
};

/** Lo que suma una serie a su grupo secundario (HU-GYM-27, criterio 4). */
const PESO_SECUNDARIO = 0.5;
/** Con menos de esta parte del promedio de los demás, un grupo va corto (criterio 5). */
const PARTE_MINIMA = 0.5;
const EJERCICIOS_CON_MAS = 5;

export type SeriesDeGrupo = {
  readonly grupo: Grupo;
  readonly series: number;
  readonly bajo: boolean;
};

/** Series efectivas por músculo. `trabajados`: los que están en las rutinas; sin series salen en cero. */
export function contarPorGrupo(
  series: readonly SerieDeCiclo[],
  umbral: number,
  trabajados: readonly Grupo[] = [],
): readonly SeriesDeGrupo[] {
  const suma = new Map<Grupo, number>(trabajados.map((grupo) => [grupo, 0]));
  const agregar = (grupo: Grupo, cuanto: number) =>
    suma.set(grupo, (suma.get(grupo) ?? 0) + cuanto);
  for (const serie of series) {
    if (!esEfectiva(serie, umbral)) continue;
    agregar(serie.grupo, 1);
    if (serie.secundario) agregar(serie.secundario, PESO_SECUNDARIO);
  }
  const total = [...suma.values()].reduce((a, b) => a + b, 0);
  return [...suma].map(([grupo, cuantas]) => {
    const otros = suma.size - 1;
    return {
      grupo,
      series: cuantas,
      bajo: otros > 0 && cuantas < ((total - cuantas) / otros) * PARTE_MINIMA,
    };
  });
}

export type VolumenDeRutina = {
  readonly rutinaId: string | null;
  /** Cuántas veces se hizo. */
  readonly veces: number;
  readonly volumen: number;
};
export type VolumenDeEjercicio = {
  readonly ejercicioId: string;
  readonly nombre: string;
  readonly volumen: number;
};

/** Agrupa las series por una clave, en el orden en que aparecen. */
function agrupar<K>(
  series: readonly SerieDeCiclo[],
  clave: (serie: SerieDeCiclo) => K,
): readonly (readonly [K, readonly SerieDeCiclo[]])[] {
  const grupos = new Map<K, SerieDeCiclo[]>();
  for (const serie of series) {
    const suyas = grupos.get(clave(serie));
    if (suyas) suyas.push(serie);
    else grupos.set(clave(serie), [serie]);
  }
  return [...grupos];
}

export const volumenPorRutina = (series: readonly SerieDeCiclo[]): readonly VolumenDeRutina[] =>
  agrupar(series, ({ rutinaId }) => rutinaId).map(([rutinaId, suyas]) => ({
    rutinaId,
    veces: new Set(suyas.map(({ sesionId }) => sesionId)).size,
    volumen: calcularVolumen(suyas),
  }));

/** Los 5 que más volumen aportaron (criterio 6). */
export const ejerciciosConMasVolumen = (
  series: readonly SerieDeCiclo[],
): readonly VolumenDeEjercicio[] =>
  agrupar(series, ({ ejercicioId }) => ejercicioId)
    .map(([ejercicioId, suyas]) => ({
      ejercicioId,
      nombre: suyas[0]?.nombre ?? '',
      volumen: calcularVolumen(suyas),
    }))
    .filter(({ volumen }) => volumen > 0)
    .sort((a, b) => b.volumen - a.volumen)
    .slice(0, EJERCICIOS_CON_MAS);
