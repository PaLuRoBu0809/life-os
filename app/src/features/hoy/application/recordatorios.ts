import type { RecordatorioDelDia } from '@/features/avisos';
import { NOMBRE_AREA } from '@/shared/areas/areas';
import { tituloDe, type BloqueDelDia } from '@/shared/bloques/proveedor';
import { formatearMinuto } from '@/shared/fechas/hora';

import { estaAbierto } from '../domain/dia';

/** Uno por bloque sin cerrar, unos minutos antes de empezar. */
export const recordatoriosDe = (
  bloques: readonly BloqueDelDia[],
  anticipacion: number,
): readonly RecordatorioDelDia[] =>
  bloques
    .filter(({ estado }) => estaAbierto(estado))
    .map((bloque) => ({
      id: bloque.id,
      tipo: 'bloque',
      minuto: bloque.inicio - anticipacion,
      titulo: tituloDe(bloque),
      texto: `${NOMBRE_AREA[bloque.area]}, a las ${formatearMinuto(bloque.inicio)}`,
    }));
