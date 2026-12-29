import { useFilas, type Fila } from '@/shared/datos';
import { fechaLocal, sumarDias } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';

import { UMBRAL_SUGERIDO } from '../domain/calculos';
import type { DiaDeCiclo, Paso } from '../domain/ciclo';
import { pasosPendientes, type PasoDelAsistente } from '../domain/asistente';
import type { Ejercicio, EjercicioDeRutina } from '../domain/ejercicio';
import type { Fase, Medida } from '../domain/fisico';
import { armarCiclo, DIAS_PREVISTOS, ejercicioDeFila, SQL_CICLO, SQL_CICLO_DIA } from './filas';

// Todas devuelven `null` mientras leen el teléfono.

export type Rutina = {
  readonly id: string;
  readonly nombre: string;
  readonly color: number;
  readonly ejercicios: number;
  /** Última fecha en que se hizo. */
  readonly ultima: string | null;
};

const SQL_RUTINAS = `select rutina.id, rutina.nombre, coalesce(rutina.color, 0) as color,
  (select count(*) from rutina_ejercicio where rutina_id = rutina.id and borrado_en is null) as ejercicios,
  (select max(fecha) from ciclo_dia where rutina_id = rutina.id and estado = 'hecho') as ultima
  from rutina where rutina.borrado_en is null order by rutina.creado_en`;

export const useRutinas = (): readonly Rutina[] | null => useFilas<Rutina>(SQL_RUTINAS);

export type EjercicioConRutinas = Ejercicio & {
  /** Nombres de las rutinas donde está. */
  readonly rutinas: readonly string[];
  /** Mejor 1RM estimado. */
  readonly marca: number | null;
};

const SQL_EJERCICIOS = `select ejercicio.*, (
    select group_concat(rutina.nombre, char(10)) from rutina_ejercicio
    join rutina on rutina.id = rutina_ejercicio.rutina_id
    where ejercicio_id = ejercicio.id and rutina_ejercicio.borrado_en is null and rutina.borrado_en is null
  ) as rutinas,
  (select max(uno_rm_estimado) from serie where ejercicio_id = ejercicio.id and borrado_en is null) as marca
  from ejercicio where ejercicio.borrado_en is null order by ejercicio.nombre collate nocase`;

export function useEjercicios(): readonly EjercicioConRutinas[] | null {
  const filas = useFilas<
    Fila<'ejercicio'> & { readonly rutinas: string | null; readonly marca: number | null }
  >(SQL_EJERCICIOS);
  return (
    filas?.map((fila) => ({
      ...ejercicioDeFila(fila),
      rutinas: fila.rutinas?.split('\n') ?? [],
      marca: fila.marca,
    })) ?? null
  );
}

const SQL_DE_RUTINA = `select ejercicio.*, rutina_ejercicio.series from rutina_ejercicio
  join ejercicio on ejercicio.id = rutina_ejercicio.ejercicio_id
  where rutina_id = ? and rutina_ejercicio.borrado_en is null order by rutina_ejercicio.orden`;

export function useEjerciciosDeRutina(id: string): readonly EjercicioDeRutina[] | null {
  const filas = useFilas<Fila<'ejercicio'> & { readonly series: number }>(SQL_DE_RUTINA, [id]);
  return filas?.map((fila) => ({ ejercicio: ejercicioDeFila(fila), series: fila.series })) ?? null;
}

export type CicloDeHoy = {
  readonly pasos: readonly Paso[];
  /** `null`: no hay ciclo o no se ha dicho dónde empieza. */
  readonly hoy: DiaDeCiclo | null;
  readonly proximos: readonly DiaDeCiclo[];
  /** Desde el primer día del ciclo hasta el último previsto. */
  readonly dias: readonly DiaDeCiclo[];
};

export function useCiclo(): CicloDeHoy | null {
  const fecha = fechaLocal(useAhora());
  const ciclo = useFilas<{ pasos: string | null }>(SQL_CICLO);
  const fijados = useFilas<Fila<'ciclo_dia'>>(SQL_CICLO_DIA);
  if (!ciclo || !fijados) return null;
  const { pasos, dias } = armarCiclo(ciclo[0]?.pasos, fijados, sumarDias(fecha, DIAS_PREVISTOS));
  return {
    pasos,
    hoy: dias.find((dia) => dia.fecha === fecha) ?? null,
    proximos: dias.filter((dia) => dia.fecha > fecha),
    dias,
  };
}

export type MisDatos = Readonly<Record<Medida, number | null>> & { readonly fase: Fase | null };

/** Lo último que se sabe de cada medida, aunque se hayan tomado en días distintos. */
const SQL_DATOS = `select
  (select estatura_cm from config_gym) as estatura,
  (select peso_kg from medida_cuerpo where peso_kg is not null order by fecha desc limit 1) as peso,
  (select cintura_cm from medida_cuerpo where cintura_cm is not null order by fecha desc limit 1) as cintura,
  (select cuello_cm from medida_cuerpo where cuello_cm is not null order by fecha desc limit 1) as cuello,
  (select fase from fase_gym order by fecha desc limit 1) as fase`;

export const useMisDatos = (): MisDatos | null => useFilas<MisDatos>(SQL_DATOS)?.[0] ?? null;

type Configuracion = {
  readonly asistenteCerrado: boolean;
  readonly umbral: number;
  readonly pendientes: readonly PasoDelAsistente[];
};

export function useConfiguracion(): Configuracion | null {
  const filas = useFilas<Fila<'config_gym'>>('select * from config_gym');
  const datos = useMisDatos();
  const rutinas = useRutinas();
  const ciclo = useCiclo();
  const metas = useFilas('select id from meta_gym where borrado_en is null');
  if (!filas || !datos || !rutinas || !ciclo || !metas) return null;
  return {
    asistenteCerrado: filas[0]?.asistente_cerrado === 1,
    umbral: filas[0]?.umbral_rir ?? UMBRAL_SUGERIDO,
    pendientes: pasosPendientes({
      datos: Object.values(datos).every((dato) => dato !== null),
      rutinas: rutinas.length > 0,
      ciclo: ciclo.pasos.length > 0,
      inicio: ciclo.hoy !== null,
      metas: metas.length > 0,
    }),
  };
}

/** Si ya hay un ciclo andando: el paso Gimnasio del primer uso no tiene nada que pedir. */
export function useHayCiclo(): boolean | null {
  const ciclo = useCiclo();
  return ciclo && ciclo.hoy !== null;
}
