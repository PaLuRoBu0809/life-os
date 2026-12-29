import { usePausas } from '@/features/ajustes';
import { useDia, useResumenes } from '@/features/hoy';
import { fechaLocal } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';

import { calcularConstancia, periodoDeConstancia, type Constancia } from '../domain/constancia';

/** La constancia de todas las áreas. `null` mientras lee. */
export function useConstancia(): Constancia | null {
  const hoy = fechaLocal(useAhora());
  const dia = useDia(hoy);
  const periodo = periodoDeConstancia(hoy, dia?.estado === 'cerrado');
  const resumenes = useResumenes(periodo.desde, periodo.hasta);
  const pausas = usePausas();
  if (!dia || !resumenes || !pausas) return null;
  return calcularConstancia(resumenes, pausas, periodo);
}
