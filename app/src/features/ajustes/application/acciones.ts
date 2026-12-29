import { z } from 'zod';

import { guardarFila, usarBase } from '@/shared/datos';

import { esZonaHoraria, LARGO_NOMBRE, type FallaDePerfil } from '../domain/perfil';

/**
 * Modelo de toda acción (ADR 0017): Zod valida, el dominio decide y `guardarFila` escribe en el teléfono.
 * No espera a la red: PowerSync sube el cambio después.
 */
const CambiosDePerfil = z.strictObject({
  nombre: z.string().trim().min(1).max(LARGO_NOMBRE).optional(),
  zonaHoraria: z.string().refine(esZonaHoraria).optional(),
});

type Resultado = { readonly ok: true } | { readonly ok: false; readonly falla: FallaDePerfil };

export async function cambiarPerfil(cambios: z.input<typeof CambiosDePerfil>): Promise<Resultado> {
  const leidos = CambiosDePerfil.safeParse(cambios);
  if (!leidos.success) {
    const enZona = leidos.error.issues.some(({ path }) => path[0] === 'zonaHoraria');
    return { ok: false, falla: enZona ? 'zona_invalida' : 'nombre_invalido' };
  }
  const { nombre, zonaHoraria } = leidos.data;
  await guardarFila('perfil', usarBase().dueno, {
    ...(nombre !== undefined && { nombre }),
    ...(zonaHoraria !== undefined && { zona_horaria: zonaHoraria }),
  });
  return { ok: true };
}
