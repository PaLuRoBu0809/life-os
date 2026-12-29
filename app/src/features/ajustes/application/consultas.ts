import { z } from 'zod';

import { AREAS_CON_BLOQUES, type AreaConBloques } from '@/shared/areas/areas';
import { useFilas, usarBase, type Fila } from '@/shared/datos';
import { leerHora } from '@/shared/fechas/hora';

import {
  CIERRE_SUGERIDO,
  LIMITE_ORGANIZA_SUGERIDO,
  type Horas,
  type Horario,
} from '../domain/horario';
import type { Perfil } from '../domain/perfil';

/** `null` mientras lee el teléfono. */
export function usePerfil(): Perfil | null {
  const filas = useFilas<Pick<Fila<'perfil'>, 'nombre' | 'zona_horaria'>>(
    'select nombre, zona_horaria from perfil',
  );
  if (!filas) return null;
  return { nombre: filas[0]?.nombre ?? null, zonaHoraria: filas[0]?.zona_horaria ?? null };
}

const HorasGuardadas = z.object({ hora_despertar: z.string(), hora_cierre: z.string() });

function leerFinDeSemana(texto: string | null): Horas | null {
  if (!texto) return null;
  const leido = HorasGuardadas.safeParse(JSON.parse(texto));
  if (!leido.success) return null;
  return {
    despertar: leerHora(leido.data.hora_despertar),
    cierre: leerHora(leido.data.hora_cierre) ?? CIERRE_SUGERIDO,
  };
}

type FilaDeHorario = Pick<
  Fila<'perfil'>,
  'hora_despertar' | 'hora_cierre' | 'horario_fin_semana' | 'hora_limite_organiza'
>;
const SQL_HORARIO =
  'select hora_despertar, hora_cierre, horario_fin_semana, hora_limite_organiza from perfil';

const horarioDeFila = (fila: FilaDeHorario | null | undefined): Horario => ({
  entreSemana: {
    despertar: leerHora(fila?.hora_despertar),
    cierre: leerHora(fila?.hora_cierre) ?? CIERRE_SUGERIDO,
  },
  finDeSemana: leerFinDeSemana(fila?.horario_fin_semana ?? null),
  limiteOrganiza: leerHora(fila?.hora_limite_organiza) ?? LIMITE_ORGANIZA_SUGERIDO,
});

/** El horario base, con el cierre sugerido si aún no eligió. `null` mientras lee el teléfono. */
export function useHorario(): Horario | null {
  const filas = useFilas<FilaDeHorario>(SQL_HORARIO);
  return filas && horarioDeFila(filas[0]);
}

/** Lo mismo, para una acción. `null` si nunca configuró un horario. */
export async function leerHorario(): Promise<Horario | null> {
  const fila = await usarBase().base.getOptional<FilaDeHorario>(SQL_HORARIO);
  return fila?.hora_cierre || fila?.hora_despertar ? horarioDeFila(fila) : null;
}

const SQL_ACTIVAS = "select area from area_config where estado = 'activa'";
const enOrden = (filas: readonly { area: string }[]): readonly AreaConBloques[] =>
  AREAS_CON_BLOQUES.filter((area) => filas.some((fila) => fila.area === area));

/** Las áreas que usa ahora, en el orden de siempre. `null` mientras lee el teléfono. */
export function useAreasActivas(): readonly AreaConBloques[] | null {
  const filas = useFilas<{ area: string }>(SQL_ACTIVAS);
  return filas && enOrden(filas);
}

/** Desde qué día está en pausa cada área que lo está. `null` mientras lee. */
export function usePausas(): Partial<Readonly<Record<AreaConBloques, string>>> | null {
  const filas = useFilas<Pick<Fila<'area_config'>, 'area' | 'pausada_desde'>>(
    "select area, pausada_desde from area_config where estado = 'pausa'",
  );
  return (
    filas && Object.fromEntries(filas.map(({ area, pausada_desde }) => [area, pausada_desde ?? '']))
  );
}

export const leerAreasActivas = async (): Promise<readonly AreaConBloques[]> =>
  enOrden(await usarBase().base.getAll<{ area: string }>(SQL_ACTIVAS));
