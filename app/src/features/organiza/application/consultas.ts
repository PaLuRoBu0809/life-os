import { useEffect, useState } from 'react';
import { create } from 'zustand';

import { useAreasActivas } from '@/features/ajustes';
import { useDia } from '@/features/hoy';
import { pedirSugerencias, type BloqueDelDia, type Sugerencia } from '@/shared/bloques/proveedor';
import { fechaLocal, minutoDelDia } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';

import { versionDe, type Version } from '../domain/version';

/** Día en que se dijo "Ahora no". Vive mientras la app siga abierta: al abrirla de nuevo, vuelve a salir. */
const usePospuesto = create<{ readonly fecha: string | null }>(() => ({ fecha: null }));

export const posponerOrganiza = (fecha: string): void => usePospuesto.setState({ fecha });

type Pendiente = { readonly version: Version | null; readonly pospuesto: boolean };

/** Si toca organizar el día. `null` mientras lee. */
export function useOrganizaPendiente(): Pendiente | null {
  const momento = useAhora();
  const fecha = fechaLocal(momento);
  const dia = useDia(fecha);
  const areas = useAreasActivas();
  const pospuesto = usePospuesto((estado) => estado.fecha === fecha);
  if (!dia || !areas) return null;
  const version = versionDe({
    estado: dia.estado,
    ahora: minutoDelDia(momento),
    limite: dia.limiteOrganiza,
    cierre: dia.cierre,
    conAreas: areas.length > 0,
  });
  return { version, pospuesto };
}

/** Lo que proponen las secciones para hoy. Se vuelve a pedir cuando cambia el plan. */
export function useSugerencias(
  fecha: string,
  bloques: readonly BloqueDelDia[],
): readonly Sugerencia[] {
  const [sugerencias, setSugerencias] = useState<readonly Sugerencia[]>([]);
  const areas = useAreasActivas();
  const clave = JSON.stringify(bloques);
  useEffect(() => {
    let vigente = true;
    // Si una sección falla, el hueco queda sin idea: igual se puede llenar a mano.
    pedirSugerencias({ fecha, bloques: JSON.parse(clave) as BloqueDelDia[] }).then(
      (nuevas) => vigente && setSugerencias(nuevas),
      () => undefined,
    );
    return () => {
      vigente = false;
    };
  }, [fecha, clave]);
  // Un área apagada o en pausa no propone nada.
  return sugerencias.filter(({ area }) => areas?.includes(area));
}
