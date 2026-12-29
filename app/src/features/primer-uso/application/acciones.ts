import { guardarFila, usarBase } from '@/shared/datos';

import { marcar, siguienteDe, type Paso, type Recorrido } from '../domain/recorrido';
import { escribirRecorrido, leerRecorrido } from './recorrido-guardado';

async function cambiarRecorrido(cambio: (actual: Recorrido) => Recorrido): Promise<Recorrido> {
  const { base, dueno } = usarBase();
  const fila = await base.getOptional<{ primer_uso: string | null }>(
    'select primer_uso from perfil',
  );
  const nuevo = cambio(leerRecorrido(fila?.primer_uso));
  await guardarFila('perfil', dueno, { primer_uso: escribirRecorrido(nuevo) });
  return nuevo;
}

/** Marca el paso y dice cuál sigue. Al pasar el último, el recorrido se cierra y devuelve `null`. */
export async function responderPaso(paso: Paso, como: 'hecho' | 'saltado'): Promise<Paso | null> {
  const nuevo = await cambiarRecorrido((actual) => {
    const marcado = marcar(actual, paso, como);
    return { ...marcado, cerrado: marcado.cerrado || siguienteDe(marcado, paso) === null };
  });
  return siguienteDe(nuevo, paso);
}

/** "Explorar primero": sale del recorrido con todo pendiente (HU-AJU-01, criterio 2). */
export const dejarParaDespues = (): Promise<Recorrido> =>
  cambiarRecorrido((actual) => ({ ...actual, cerrado: true }));

export const cerrarTarjeta = (): Promise<Recorrido> =>
  cambiarRecorrido((actual) => ({ ...actual, tarjetaCerrada: true }));
