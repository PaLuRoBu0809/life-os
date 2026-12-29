import { idDeSesion, usarBase, type Fila } from '@/shared/datos';
import { fechaLocal } from '@/shared/fechas/momento';

import type { Marca } from '../domain/calculos';
import type { EjercicioEnSesion, SerieHecha } from '../domain/sesion';
import { ejercicioDeFila } from './filas';

export const SQL_SESION = `select sesion_gym.*, rutina.nombre as rutina from sesion_gym
  left join rutina on rutina.id = sesion_gym.rutina_id where sesion_gym.id = ?`;

export const SQL_EJERCICIOS_DE_SESION = `select ejercicio.*, uno.series, uno.terminado,
    uno.objetivo_peso_kg, uno.objetivo_reps, uno.objetivo_rir,
    uno.proximo_peso_kg, uno.proximo_reps, uno.proximo_rir
  from sesion_ejercicio uno join ejercicio on ejercicio.id = uno.ejercicio_id
  where uno.sesion_id = ? and uno.borrado_en is null order by uno.orden`;

export const SQL_SERIES = `select * from serie where sesion_id = ? and borrado_en is null
  order by hecha_en, creado_en`;

/** Las series de la última vez que se hizo cada ejercicio de la sesión. */
export const SQL_ANTERIORES = `select serie.*, sesion_gym.inicio from sesion_gym actual
  join sesion_ejercicio uno on uno.sesion_id = actual.id
  join serie on serie.ejercicio_id = uno.ejercicio_id and serie.borrado_en is null
  join sesion_gym on sesion_gym.id = serie.sesion_id
  where actual.id = ? and serie.sesion_id = (
    select otra.sesion_id from serie otra join sesion_gym suya on suya.id = otra.sesion_id
    where otra.ejercicio_id = uno.ejercicio_id and otra.borrado_en is null and suya.inicio < actual.inicio
    order by suya.inicio desc limit 1)
  order by serie.hecha_en, serie.creado_en`;

export const SQL_MARCAS = `select serie.ejercicio_id, max(serie.uno_rm_estimado) as marca from sesion_gym actual
  join sesion_ejercicio uno on uno.sesion_id = actual.id
  join serie on serie.ejercicio_id = uno.ejercicio_id and serie.borrado_en is null
  join sesion_gym on sesion_gym.id = serie.sesion_id and sesion_gym.inicio < actual.inicio
  where actual.id = ? group by serie.ejercicio_id`;

export type FilaDeSesion = Fila<'sesion_gym'> & { readonly rutina: string | null };
export type FilaDeEjercicio = Fila<'ejercicio'> &
  Pick<
    Fila<'sesion_ejercicio'>,
    | 'series'
    | 'terminado'
    | 'objetivo_peso_kg'
    | 'objetivo_reps'
    | 'objetivo_rir'
    | 'proximo_peso_kg'
    | 'proximo_reps'
    | 'proximo_rir'
  >;
export type FilaDeSerie = Fila<'serie'>;
export type FilaAnterior = FilaDeSerie & { readonly inicio: string };
export type FilaDeMarca = { readonly ejercicio_id: string; readonly marca: number | null };

export type Sesion = {
  readonly id: string;
  readonly bloqueId: string;
  readonly rutinaId: string | null;
  readonly rutina: string | null;
  readonly inicio: string;
  readonly fin: string | null;
  readonly ejercicios: readonly EjercicioEnSesion[];
};

const marcaDe = (peso: number | null, reps: number | null, rir: number | null): Marca | null =>
  peso === null || reps === null || rir === null ? null : { peso, reps, rir };

const serieDeFila = (fila: FilaDeSerie): SerieHecha => ({
  id: fila.id,
  // Las cuatro son obligatorias en Postgres.
  peso: fila.peso_kg ?? 0,
  reps: fila.reps ?? 1,
  rir: fila.rir ?? 0,
  hechaEn: fila.hecha_en ?? '',
  descanso: fila.descanso_seg,
});

export function armarSesion(
  sesion: FilaDeSesion,
  ejercicios: readonly FilaDeEjercicio[],
  series: readonly FilaDeSerie[],
  anteriores: readonly FilaAnterior[],
  marcas: readonly FilaDeMarca[],
): Sesion {
  return {
    id: sesion.id,
    bloqueId: sesion.bloque_id ?? '',
    rutinaId: sesion.rutina_id,
    rutina: sesion.rutina,
    inicio: sesion.inicio ?? '',
    fin: sesion.fin,
    ejercicios: ejercicios.map((fila) => {
      const suyas = anteriores.filter(({ ejercicio_id }) => ejercicio_id === fila.id);
      return {
        ejercicio: ejercicioDeFila(fila),
        previstas: fila.series ?? 1,
        terminado: fila.terminado === 1,
        objetivo: marcaDe(fila.objetivo_peso_kg, fila.objetivo_reps, fila.objetivo_rir),
        proximo: marcaDe(fila.proximo_peso_kg, fila.proximo_reps, fila.proximo_rir),
        series: series.filter(({ ejercicio_id }) => ejercicio_id === fila.id).map(serieDeFila),
        anterior: suyas[0]
          ? { fecha: fechaLocal(new Date(suyas[0].inicio)), series: suyas.map(serieDeFila) }
          : null,
        marca: marcas.find(({ ejercicio_id }) => ejercicio_id === fila.id)?.marca ?? null,
      };
    }),
  };
}

/** Para una acción. En pantalla, `useSesion`. */
export async function leerSesion(bloqueId: string): Promise<Sesion | null> {
  const { base } = usarBase();
  const id = [idDeSesion(bloqueId)];
  const sesion = await base.getOptional<FilaDeSesion>(SQL_SESION, id);
  if (!sesion) return null;
  return armarSesion(
    sesion,
    await base.getAll<FilaDeEjercicio>(SQL_EJERCICIOS_DE_SESION, id),
    await base.getAll<FilaDeSerie>(SQL_SERIES, id),
    await base.getAll<FilaAnterior>(SQL_ANTERIORES, id),
    await base.getAll<FilaDeMarca>(SQL_MARCAS, id),
  );
}
