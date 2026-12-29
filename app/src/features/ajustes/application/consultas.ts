import { z } from 'zod';

import { AREAS_CON_BLOQUES, type AreaConBloques } from '@/shared/areas/areas';
import { useFilas, type Fila } from '@/shared/datos';
import { leerHora } from '@/shared/fechas/hora';

import { CIERRE_SUGERIDO, type Horas, type Horario } from '../domain/horario';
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

/** El horario base, con el cierre sugerido si aún no eligió. `null` mientras lee el teléfono. */
export function useHorario(): Horario | null {
  const filas = useFilas<
    Pick<Fila<'perfil'>, 'hora_despertar' | 'hora_cierre' | 'horario_fin_semana'>
  >('select hora_despertar, hora_cierre, horario_fin_semana from perfil');
  if (!filas) return null;
  return {
    entreSemana: {
      despertar: leerHora(filas[0]?.hora_despertar),
      cierre: leerHora(filas[0]?.hora_cierre) ?? CIERRE_SUGERIDO,
    },
    finDeSemana: leerFinDeSemana(filas[0]?.horario_fin_semana ?? null),
  };
}

/** Las áreas que usa ahora, en el orden de siempre. `null` mientras lee el teléfono. */
export function useAreasActivas(): readonly AreaConBloques[] | null {
  const filas = useFilas<{ area: string }>("select area from area_config where estado = 'activa'");
  return filas && AREAS_CON_BLOQUES.filter((area) => filas.some((fila) => fila.area === area));
}
