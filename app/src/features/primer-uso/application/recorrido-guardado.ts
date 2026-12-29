import { z } from 'zod';

import { SIN_EMPEZAR, type Recorrido } from '../domain/recorrido';

/** Los nombres de paso quedan como texto: una versión más nueva de la app puede traer otros. */
const Guardado = z.object({
  hechos: z.array(z.string()).default([]),
  saltados: z.array(z.string()).default([]),
  cerrado: z.boolean().default(false),
  tarjeta_cerrada: z.boolean().default(false),
});

export function leerRecorrido(texto: string | null | undefined): Recorrido {
  if (!texto) return SIN_EMPEZAR;
  const leido = Guardado.safeParse(JSON.parse(texto));
  if (!leido.success) return SIN_EMPEZAR;
  const { tarjeta_cerrada: tarjetaCerrada, ...resto } = leido.data;
  return { ...resto, tarjetaCerrada };
}

export const escribirRecorrido = ({ tarjetaCerrada, ...resto }: Recorrido): string =>
  JSON.stringify({ ...resto, tarjeta_cerrada: tarjetaCerrada });
