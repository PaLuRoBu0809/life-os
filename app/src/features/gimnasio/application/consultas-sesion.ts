import { useBloquesDelDia } from '@/features/hoy';
import type { BloqueDelDia } from '@/shared/bloques/proveedor';
import { idDeSesion, useFilas } from '@/shared/datos';
import { fechaLocal } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';

import {
  armarSesion,
  SQL_ANTERIORES,
  SQL_EJERCICIOS_DE_SESION,
  SQL_MARCAS,
  SQL_SERIES,
  SQL_SESION,
  type FilaAnterior,
  type FilaDeEjercicio,
  type FilaDeMarca,
  type FilaDeSerie,
  type FilaDeSesion,
  type Sesion,
} from './filas-sesion';

export type { Sesion } from './filas-sesion';

/** La sesión de un bloque. `undefined` mientras lee; `null` si no se ha empezado o no hay bloque. */
export function useSesion(bloqueId: string | null): Sesion | null | undefined {
  const id = [bloqueId === null ? '' : idDeSesion(bloqueId)];
  const sesion = useFilas<FilaDeSesion>(SQL_SESION, id);
  const ejercicios = useFilas<FilaDeEjercicio>(SQL_EJERCICIOS_DE_SESION, id);
  const series = useFilas<FilaDeSerie>(SQL_SERIES, id);
  const anteriores = useFilas<FilaAnterior>(SQL_ANTERIORES, id);
  const marcas = useFilas<FilaDeMarca>(SQL_MARCAS, id);
  if (!sesion || !ejercicios || !series || !anteriores || !marcas) return undefined;
  return sesion[0] ? armarSesion(sesion[0], ejercicios, series, anteriores, marcas) : null;
}

/** El entreno que está en curso hoy. */
export function useEntrenoEnCurso(): BloqueDelDia | null {
  const bloques = useBloquesDelDia(fechaLocal(useAhora()));
  return bloques?.find(({ area, estado }) => area === 'gimnasio' && estado === 'en_curso') ?? null;
}
