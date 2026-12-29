/** Pasos que piden algo, en orden. La bienvenida va antes y es el paso 1 (HU-AJU-01). */
export const PASOS = ['areas', 'horario', 'avisos'] as const;
export type Paso = (typeof PASOS)[number];

export const NOMBRE_PASO: Readonly<Record<Paso, string>> = {
  areas: 'Áreas',
  horario: 'Horario',
  avisos: 'Avisos',
};

/** Se guardan los pasos hechos, no los que faltan: uno que aparezca después sale como pendiente. */
export type Recorrido = {
  readonly hechos: readonly string[];
  readonly saltados: readonly string[];
  /** Ya salió del recorrido, terminado o no. */
  readonly cerrado: boolean;
  readonly tarjetaCerrada: boolean;
};

export const SIN_EMPEZAR: Recorrido = {
  hechos: [],
  saltados: [],
  cerrado: false,
  tarjetaCerrada: false,
};

export const TOTAL_PASOS = PASOS.length + 1;
export const numeroDe = (paso: Paso): number => PASOS.indexOf(paso) + 2;

export const pendientes = ({ hechos }: Recorrido): readonly Paso[] =>
  PASOS.filter((paso) => !hechos.includes(paso));

/** Dónde retomar si la app se cerró a la mitad. `null`: no queda nada por preguntar. */
export const porResponder = (recorrido: Recorrido): Paso | null =>
  pendientes(recorrido).find((paso) => !recorrido.saltados.includes(paso)) ?? null;

/** El que sigue a `actual`, sin repetir los hechos. `null`: era el último. */
export const siguienteDe = (recorrido: Recorrido, actual: Paso): Paso | null =>
  pendientes(recorrido).find((paso) => numeroDe(paso) > numeroDe(actual)) ?? null;

export function marcar(recorrido: Recorrido, paso: Paso, como: 'hecho' | 'saltado'): Recorrido {
  const sin = (lista: readonly string[]) => lista.filter((otro) => otro !== paso);
  return como === 'hecho'
    ? { ...recorrido, hechos: [...sin(recorrido.hechos), paso], saltados: sin(recorrido.saltados) }
    : { ...recorrido, saltados: [...sin(recorrido.saltados), paso] };
}

export type TextoDeTarjeta = { readonly titulo: string; readonly descripcion: string };

/** La tarjeta de Hoy. `null`: no falta nada o la persona ya la cerró (HU-AJU-06). */
export function tarjetaDe(recorrido: Recorrido): TextoDeTarjeta | null {
  const faltan = pendientes(recorrido);
  if (faltan.length === 0 || !recorrido.cerrado || recorrido.tarjetaCerrada) return null;
  const nombres = faltan.map((paso) => NOMBRE_PASO[paso]);
  const ultimo = nombres.at(-1) ?? '';
  const lista = nombres.length > 1 ? `${nombres.slice(0, -1).join(', ')} y ${ultimo}` : ultimo;
  return {
    titulo: faltan.length === 1 ? 'Te falta 1 paso' : `Te faltan ${faltan.length} pasos`,
    descripcion: `${lista}. Así tu día sale más completo.`,
  };
}
