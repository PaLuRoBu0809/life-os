import type { CommonPowerSyncDatabase } from '@powersync/common';
import { create } from 'zustand';

export type Base = CommonPowerSyncDatabase;
export type BaseAbierta = { readonly base: Base; readonly dueno: string };

/** La base de quien usa la app ahora. `null` mientras no haya elegido con o sin cuenta. */
export const useBaseAbierta = create<{ readonly abierta: BaseAbierta | null }>()(() => ({
  abierta: null,
}));

export function usarBase(): BaseAbierta {
  const { abierta } = useBaseAbierta.getState();
  if (!abierta) throw new Error('No hay una base abierta: falta elegir con o sin cuenta.');
  return abierta;
}
