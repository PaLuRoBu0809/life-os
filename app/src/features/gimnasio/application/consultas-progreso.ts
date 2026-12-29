import { useFilas, type Fila } from '@/shared/datos';
import { fechaLocal } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';

import type { Marca } from '../domain/calculos';
import type { MedidaDelDia } from '../domain/cuerpo';
import type { Grupo } from '../domain/ejercicio';
import { SQL_CICLO, SQL_CICLO_DIA } from './filas';
import {
  armarProgreso,
  SQL_CONFIG,
  SQL_GRUPOS,
  SQL_MARCAS_DE_SESIONES,
  SQL_MEDIDAS,
  SQL_METAS,
  SQL_SERIES_DESDE,
  type FilaDeMarcaDeSesion,
  type FilaDeMeta,
  type FilaDeSerieDeCiclo,
  type Progreso,
} from './filas-progreso';
import { armarVolumen, desdeCuando, type VolumenDeCiclo } from './volumen-de-ciclos';

export type { MetaMedida, Progreso } from './filas-progreso';
export type { VolumenDeCiclo } from './volumen-de-ciclos';

/** Metas, marcas, medidas y ciclos con los números de hoy. `null` mientras lee. */
export function useProgreso(): Progreso | null {
  const hoy = fechaLocal(useAhora());
  const metas = useFilas<FilaDeMeta>(SQL_METAS);
  const marcas = useFilas<FilaDeMarcaDeSesion>(SQL_MARCAS_DE_SESIONES);
  const medidas = useFilas<MedidaDelDia>(SQL_MEDIDAS);
  const config = useFilas<Fila<'config_gym'>>(SQL_CONFIG);
  const ciclo = useFilas<{ pasos: string | null }>(SQL_CICLO);
  const dias = useFilas<Fila<'ciclo_dia'>>(SQL_CICLO_DIA);
  if (!metas || !marcas || !medidas || !config || !ciclo || !dias) return null;
  return armarProgreso({ metas, marcas, medidas, config, ciclo, dias }, hoy);
}

/** El volumen de los últimos ciclos, del más viejo al actual. */
export function useVolumen({ ciclos, hoy }: Progreso): readonly VolumenDeCiclo[] | null {
  const filas = useFilas<FilaDeSerieDeCiclo>(SQL_SERIES_DESDE, [desdeCuando(ciclos, hoy)]);
  return filas && armarVolumen(ciclos, filas);
}

export const useGruposTrabajados = (): readonly Grupo[] | null =>
  useFilas<{ grupo: Grupo }>(SQL_GRUPOS)?.map(({ grupo }) => grupo) ?? null;

export type SesionDeEjercicio = {
  readonly sesionId: string;
  readonly fecha: string;
  readonly series: readonly Marca[];
};

const SQL_HISTORIAL = `select serie.sesion_id, serie.peso_kg, serie.reps, serie.rir, sesion_gym.inicio
  from serie join sesion_gym on sesion_gym.id = serie.sesion_id
  where serie.ejercicio_id = ? and serie.borrado_en is null
  order by sesion_gym.inicio desc, serie.hecha_en, serie.creado_en`;

/** Todas las veces que se hizo un ejercicio, de la más nueva a la más vieja. */
export function useHistorialDeEjercicio(id: string): readonly SesionDeEjercicio[] | null {
  const filas = useFilas<
    Pick<FilaDeSerieDeCiclo, 'sesion_id' | 'peso_kg' | 'reps' | 'rir' | 'inicio'>
  >(SQL_HISTORIAL, [id]);
  if (!filas) return null;
  const sesiones: { sesionId: string; fecha: string; series: Marca[] }[] = [];
  for (const { sesion_id, inicio, peso_kg: peso, reps, rir } of filas) {
    const actual = sesiones.at(-1);
    if (actual?.sesionId === sesion_id) actual.series.push({ peso, reps, rir });
    else {
      sesiones.push({
        sesionId: sesion_id,
        fecha: fechaLocal(new Date(inicio)),
        series: [{ peso, reps, rir }],
      });
    }
  }
  return sesiones;
}

const SQL_EMPUJAN = `select rutina_ejercicio.rutina_id, ejercicio.nombre, meta_gym.valor from meta_gym
  join rutina_ejercicio on rutina_ejercicio.ejercicio_id = meta_gym.ejercicio_id
    and rutina_ejercicio.borrado_en is null
  join ejercicio on ejercicio.id = meta_gym.ejercicio_id
  where meta_gym.estado = 'activa' and meta_gym.borrado_en is null order by rutina_ejercicio.orden`;

export type MetaDeRutina = { readonly nombre: string; readonly valor: number };

/** La primera meta de fuerza de cada rutina: a la que empuja su entreno (HU-GYM-25, criterio 1). */
export function useMetaPorRutina(): ReadonlyMap<string, MetaDeRutina> {
  const filas = useFilas<MetaDeRutina & { readonly rutina_id: string }>(SQL_EMPUJAN) ?? [];
  return new Map(
    [...filas].reverse().map(({ rutina_id, nombre, valor }) => [rutina_id, { nombre, valor }]),
  );
}
