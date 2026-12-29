import { leerAreasActivas } from '@/features/ajustes';
import { hayCiclo } from '@/features/gimnasio';
import { guardarFila, usarBase } from '@/shared/datos';

import { marcar, pasosDe, siguienteDe, type Paso, type Recorrido } from '../domain/recorrido';
import { escribirRecorrido, leerRecorrido } from './recorrido-guardado';

async function cambiarRecorrido(cambio: (actual: Recorrido) => Recorrido): Promise<void> {
  const { base, dueno } = usarBase();
  const fila = await base.getOptional<{ primer_uso: string | null }>(
    'select primer_uso from perfil',
  );
  const nuevo = cambio(leerRecorrido(fila?.primer_uso));
  await guardarFila('perfil', dueno, { primer_uso: escribirRecorrido(nuevo) });
}

/** Marca el paso y dice cuál sigue. Al pasar el último, el recorrido se cierra y devuelve `null`. */
export async function responderPaso(paso: Paso, como: 'hecho' | 'saltado'): Promise<Paso | null> {
  const activo = (await leerAreasActivas()).includes('gimnasio');
  const conCiclo = await hayCiclo();
  let siguiente: Paso | null = null;
  await cambiarRecorrido((actual) => {
    const marcado = marcar(actual, paso, como);
    siguiente = siguienteDe(marcado, pasosDe(marcado, { activo, conCiclo }), paso);
    return { ...marcado, cerrado: marcado.cerrado || siguiente === null };
  });
  return siguiente;
}

/** "Explorar primero": sale del recorrido con todo pendiente (HU-AJU-01, criterio 2). */
export const dejarParaDespues = (): Promise<void> =>
  cambiarRecorrido((actual) => ({ ...actual, cerrado: true }));

export const cerrarTarjeta = (): Promise<void> =>
  cambiarRecorrido((actual) => ({ ...actual, tarjetaCerrada: true }));
