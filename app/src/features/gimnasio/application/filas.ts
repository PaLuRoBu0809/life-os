import { z } from 'zod';

import { usarBase, type Fila } from '@/shared/datos';
import { fechaLocal, sumarDias } from '@/shared/fechas/momento';
import { ahoraMismo } from '@/shared/fechas/usar-ahora';

import { recorrerCiclo, type DiaDeCiclo, type EstadoCicloDia, type Paso } from '../domain/ciclo';
import { SUGERIDO, type Ejercicio, type Grupo } from '../domain/ejercicio';

/** Una fila puede bajar sin las columnas que nadie llenó: lo sugerido se pone aquí. */
export const ejercicioDeFila = (fila: Fila<'ejercicio'>): Ejercicio => ({
  id: fila.id,
  nombre: fila.nombre ?? '',
  // Los grupos los limita Postgres con un `check`.
  grupo: fila.grupo_principal as Grupo,
  secundario: fila.grupo_secundario as Grupo | null,
  descanso: fila.descanso_seg ?? SUGERIDO.descanso,
  vibrar: fila.vibrar_descanso !== 0,
  incremento: fila.incremento_kg ?? SUGERIDO.incremento,
});

export const SQL_CICLO = 'select pasos from ciclo';
export const SQL_CICLO_DIA = 'select * from ciclo_dia where borrado_en is null order by fecha';

const Pasos = z.array(z.string().nullable());

export function leerPasos(texto: string | null | undefined): readonly Paso[] {
  const leidos = Pasos.safeParse(texto ? JSON.parse(texto) : []);
  return leidos.success ? leidos.data : [];
}

export const diaDeFila = (fila: Fila<'ciclo_dia'>): DiaDeCiclo => ({
  fecha: fila.fecha ?? '',
  vuelta: fila.vuelta ?? 1,
  orden: fila.orden ?? 1,
  total: fila.total ?? 1,
  rutinaId: fila.rutina_id,
  estado: (fila.estado ?? 'previsto') as EstadoCicloDia,
  recupera: fila.recupera,
});

/** Cuántos entrenos pasados dicen la hora y la duración de costumbre. */
export const ENTRENOS_QUE_MIRA = 10;
/** Cuántos días del ciclo se ven por delante. */
export const DIAS_PREVISTOS = 7;

export type Ciclo = {
  readonly pasos: readonly Paso[];
  /** Desde el primer día del ciclo hasta la fecha pedida. */
  readonly dias: readonly DiaDeCiclo[];
};

export const armarCiclo = (
  pasos: string | null | undefined,
  fijados: readonly Fila<'ciclo_dia'>[],
  hasta: string,
): Ciclo => {
  const leidos = leerPasos(pasos);
  return { pasos: leidos, dias: recorrerCiclo(leidos, fijados.map(diaDeFila), hasta, sumarDias) };
};

/** El ciclo con los días que se ven por delante. */
export const leerCicloCompleto = (hoy: string): Promise<Ciclo> =>
  leerCiclo(sumarDias(hoy, DIAS_PREVISTOS));

/** Si ya hay un ciclo andando. */
export async function hayCiclo(): Promise<boolean> {
  const hoy = fechaLocal(ahoraMismo());
  return (await leerCiclo(hoy)).dias.at(-1)?.fecha === hoy;
}

/** Para una acción o una sugerencia. */
export async function leerCiclo(hasta: string): Promise<Ciclo> {
  const { base } = usarBase();
  const ciclo = await base.getOptional<{ pasos: string | null }>(SQL_CICLO);
  return armarCiclo(ciclo?.pasos, await base.getAll<Fila<'ciclo_dia'>>(SQL_CICLO_DIA), hasta);
}
