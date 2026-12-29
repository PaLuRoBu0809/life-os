import { useFilas, type Fila } from '@/shared/datos';
import { leerHora } from '@/shared/fechas/hora';

import {
  ANTICIPACION_POR_DEFECTO,
  repartirRecordatorios,
  type Recordatorio,
  REGLAS_POR_DEFECTO,
  type ReglasDeAvisos,
} from '../domain/programar';

export type FilaDeReglas = Pick<
  Fila<'config_avisos'>,
  'limite_diario' | 'silencio_desde' | 'silencio_hasta' | 'anticipacion_min'
>;

export const SQL_REGLAS =
  'select limite_diario, silencio_desde, silencio_hasta, anticipacion_min from config_avisos';

export type AjustesDeAvisos = ReglasDeAvisos & { readonly anticipacion: number };

export const reglasDeFila = (fila: FilaDeReglas | null | undefined): AjustesDeAvisos => ({
  limite: fila?.limite_diario ?? REGLAS_POR_DEFECTO.limite,
  silencioDesde: leerHora(fila?.silencio_desde) ?? REGLAS_POR_DEFECTO.silencioDesde,
  silencioHasta: leerHora(fila?.silencio_hasta) ?? REGLAS_POR_DEFECTO.silencioHasta,
  anticipacion: fila?.anticipacion_min ?? ANTICIPACION_POR_DEFECTO,
});

/** Las que rigen ahora, para mostrarlas. */
export const useReglasDeAvisos = (): AjustesDeAvisos =>
  reglasDeFila(useFilas<FilaDeReglas>(SQL_REGLAS)?.[0]);

/** Cuántos de estos van a sonar, para contarlo antes de comenzar el día. */
export const cuantosSuenan = (
  recordatorios: readonly Recordatorio[],
  reglas: ReglasDeAvisos,
  ahora: number,
): number => repartirRecordatorios(recordatorios, { reglas, ahora, yaSonaron: 0 }).suenan.length;
