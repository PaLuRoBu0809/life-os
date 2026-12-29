import { useEffect } from 'react';

import { fechaLocal } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';

import { avisarProgreso } from './avisos-progreso';

/** Una vez al día, mientras la app está abierta: una meta también se atrasa por no entrenar (HU-GYM-26). */
export function useGimnasioEnMarcha(): void {
  const hoy = fechaLocal(useAhora());
  useEffect(() => {
    // Si falla, lo intenta al terminar la próxima sesión.
    avisarProgreso().catch(() => undefined);
  }, [hoy]);
}
