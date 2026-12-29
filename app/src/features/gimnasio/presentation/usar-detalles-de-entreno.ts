import type { BloqueDelDia } from '@/shared/bloques/proveedor';
import { escribirNumero } from '@/shared/numeros/numero';

import { useMetaPorRutina } from '../application/consultas-progreso';
import { useEntrenoEnCurso, useSesion } from '../application/consultas-sesion';
import { resumirSesion } from '../domain/sesion';
import { plural } from './textos';

/** Lo que dice en Hoy el bloque de un entreno sin cerrar (HU-GYM-25, criterio 1). `undefined`: nada que agregar. */
export function useDetalleDeEntreno(): (bloque: BloqueDelDia) => string | undefined {
  const metas = useMetaPorRutina();
  const enCurso = useEntrenoEnCurso();
  const sesion = useSesion(enCurso?.id ?? null);
  return ({ id, estado, objetoId }) => {
    if (sesion && id === enCurso?.id) {
      const { hechos, total, records } = resumirSesion(sesion.ejercicios, true);
      const logro = records.length > 0 ? ` · ${plural(records.length, 'récord')}` : '';
      return `${hechos} de ${total}${logro}`;
    }
    const meta = estado === 'planeado' ? metas.get(objetoId ?? '') : undefined;
    return meta && `→ ${meta.nombre} ${escribirNumero(meta.valor)} kg`;
  };
}
