import { useState, type ReactNode } from 'react';

import type { BloqueDelDia } from '@/shared/bloques/proveedor';

import { HojaFalta, usePorDecidir } from './hoja-falta';

/**
 * Quitar de hoy el entreno del ciclo pregunta antes cómo sigue (HU-HOY-10, criterio 3). `alQuitar` devuelve
 * `true` si se encarga; cerrar la hoja no quita nada.
 */
export function useQuitarEntreno(): {
  readonly alQuitar: (bloque: BloqueDelDia) => boolean;
  readonly hoja: ReactNode;
} {
  const decidir = usePorDecidir('hoy');
  const [abierta, setAbierta] = useState(false);
  return {
    alQuitar: ({ objetoTipo, objetoId }) => {
      const esElDelCiclo =
        objetoTipo === 'rutina' && decidir?.faltas.some(({ rutinaId }) => rutinaId === objetoId);
      if (esElDelCiclo) setAbierta(true);
      return esElDelCiclo === true;
    },
    hoja: abierta ? (
      <HojaFalta cual="hoy" textoConfirmar="Quitar de hoy" alCerrar={() => setAbierta(false)} />
    ) : null,
  };
}
