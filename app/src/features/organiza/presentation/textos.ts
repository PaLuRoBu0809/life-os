import type { Energia } from '@/features/hoy';

export const NOMBRE_ENERGIA: Readonly<Record<Energia, string>> = {
  baja: 'Baja',
  normal: 'Normal',
  alta: 'Alta',
};

export const DE_CUATRO = (actual: number) => ({ actual, total: 4 });
