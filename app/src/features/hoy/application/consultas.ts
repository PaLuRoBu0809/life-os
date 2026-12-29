import { horasDelDia, useHorario } from '@/features/ajustes';
import type { Tramo } from '@/shared/bloques/bloque';
import type { BloqueDelDia } from '@/shared/bloques/proveedor';
import { useFilas, type Fila } from '@/shared/datos';
import { leerHora } from '@/shared/fechas/hora';
import { inicioDeFecha } from '@/shared/fechas/momento';

import { jornada } from '../domain/dia';
import { huecoParecido } from '../domain/huecos';
import type { ResumenDelDia } from '../domain/resumen';
import { leerAreas } from './cierre';
import { bloqueDeFila, SQL_BLOQUE, SQL_BLOQUES_DEL_DIA, type FilaDeBloque } from './filas';

/** En orden de hora. `null` mientras lee el teléfono. */
export function useBloquesDelDia(fecha: string): readonly BloqueDelDia[] | null {
  return useFilas<FilaDeBloque>(SQL_BLOQUES_DEL_DIA, [fecha])?.map(bloqueDeFila) ?? null;
}

/** `undefined` mientras lee; `null` si no existe. */
export function useBloque(id: string): BloqueDelDia | null | undefined {
  const filas = useFilas<FilaDeBloque>(SQL_BLOQUE, [id]);
  return filas ? (filas[0] ? bloqueDeFila(filas[0]) : null) : undefined;
}

export type Dia = {
  readonly fecha: string;
  readonly estado: 'pendiente' | 'en_curso' | 'cerrado';
  readonly energia: 'baja' | 'normal' | 'alta' | null;
  /** Horas dormidas. `null`: no respondió. */
  readonly sueno: number | null;
  readonly focoId: string | null;
  readonly cerradoEn: string | null;
  readonly despertar: number | null;
  readonly cierre: number;
  readonly limiteOrganiza: number;
};

/** El día con sus horas: las que tenía al crearse o, si no las tenía, las del perfil. `null` mientras lee. */
export function useDia(fecha: string): Dia | null {
  const filas = useFilas<Fila<'dia'>>('select * from dia where fecha = ?', [fecha]);
  const horario = useHorario();
  if (!filas || !horario) return null;
  const fila = filas[0];
  const { despertar, cierre } = horasDelDia(horario, inicioDeFecha(fecha));
  return {
    fecha,
    // Los limita Postgres con un `check`.
    estado: (fila?.estado ?? 'pendiente') as Dia['estado'],
    energia: (fila?.energia ?? null) as Dia['energia'],
    sueno: fila?.horas_sueno ?? null,
    focoId: fila?.bloque_foco_id ?? null,
    cerradoEn: fila?.cerrado_en ?? null,
    despertar: leerHora(fila?.hora_despertar) ?? despertar,
    cierre: leerHora(fila?.hora_cierre) ?? cierre,
    limiteOrganiza: leerHora(fila?.hora_limite_organiza) ?? horario.limiteOrganiza,
  };
}

/** Los números guardados de cada día, por área. `null` mientras lee. */
export function useResumenes(
  desde: string,
  hasta: string,
): readonly { readonly fecha: string; readonly areas: ResumenDelDia['areas'] }[] | null {
  const filas = useFilas<Pick<Fila<'resumen_dia'>, 'fecha' | 'areas'>>(
    'select fecha, areas from resumen_dia where fecha between ? and ? order by fecha',
    [desde, hasta],
  );
  return (
    filas?.map(({ fecha, areas }) => ({ fecha: fecha ?? '', areas: leerAreas(areas) })) ?? null
  );
}

/** Dónde cabría ese tramo en otro día. `undefined` mientras lee; `null` si no cabe. */
export function useHuecoParecido(fecha: string, tramo: Tramo): Tramo | null | undefined {
  const bloques = useBloquesDelDia(fecha);
  const dia = useDia(fecha);
  if (!bloques || !dia) return undefined;
  return huecoParecido(bloques, tramo, jornada(dia.despertar, dia.cierre));
}
