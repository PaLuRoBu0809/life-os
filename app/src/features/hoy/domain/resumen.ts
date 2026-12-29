import { AREAS_CON_BLOQUES, type AreaConBloques } from '@/shared/areas/areas';
import { tituloDe, type BloqueDelDia } from '@/shared/bloques/proveedor';

/** Sube cuando cambia la forma de calcular: los resúmenes guardados se rehacen (ADR 0020). */
export const VERSION_FORMULA = 1;

/** Un bloque a medias cuenta la mitad (ADR 0010). */
const PESO_PARCIAL = 0.5;

/** Donde un bloque que se quedó sin cerrar cuenta el tiempo planeado (HU-HOY-15, criterio 2). */
const CUENTA_SIN_CERRAR: readonly AreaConBloques[] = ['proyectos', 'aprendizaje'];

export type Cuenta = {
  /** Bloques del plan. Lo que se registró aparte no entra: ni suma ni resta. */
  readonly planeados: number;
  readonly hechos: number;
  readonly parciales: number;
  /** Tiempo hecho, también lo de fuera del plan. */
  readonly minutos: number;
};

export type ResumenDelDia = Cuenta & {
  /** En %, sin decimales. `null`: no había plan. */
  readonly cumplimiento: number | null;
  readonly areas: Partial<
    Readonly<Record<AreaConBloques, Cuenta & { readonly resultado: string | null }>>
  >;
};

export function minutosHechos(bloque: BloqueDelDia): number {
  const { estado, area, inicio, fin, minutos, noHecho } = bloque;
  if (estado === 'hecho' || estado === 'parcial') return minutos ?? fin - inicio;
  const olvidado = estado === 'sin_cerrar' && !noHecho;
  return olvidado && CUENTA_SIN_CERRAR.includes(area) ? fin - inicio : 0;
}

export function contar(bloques: readonly BloqueDelDia[]): Cuenta {
  const plan = bloques.filter(({ delPlan }) => delPlan);
  const cuantos = (cual: BloqueDelDia['estado']) =>
    plan.filter(({ estado }) => estado === cual).length;
  return {
    planeados: plan.length,
    hechos: cuantos('hecho'),
    parciales: cuantos('parcial'),
    minutos: bloques.reduce((suma, bloque) => suma + minutosHechos(bloque), 0),
  };
}

export const calcularCumplimiento = ({
  planeados,
  hechos,
  parciales,
}: Omit<Cuenta, 'minutos'>): number | null =>
  planeados > 0 ? Math.round(((hechos + PESO_PARCIAL * parciales) / planeados) * 100) : null;

/** "Torso · 6 de 6 ejercicios": lo que se hizo, un texto por bloque. */
export const loQueSeHizo = (bloques: readonly BloqueDelDia[]): readonly string[] =>
  bloques
    .filter(({ estado }) => estado === 'hecho' || estado === 'parcial')
    .map((bloque) =>
      [tituloDe(bloque), bloque.detalle ?? bloque.resumen].filter(Boolean).join(' · '),
    );

/** Los números del día (HU-HOY-14). Son los que lee Claude y de los que sale la constancia. */
export function resumirDia(bloques: readonly BloqueDelDia[]): ResumenDelDia {
  const areas = AREAS_CON_BLOQUES.flatMap((area) => {
    const suyos = bloques.filter((bloque) => bloque.area === area);
    if (suyos.length === 0) return [];
    return [[area, { ...contar(suyos), resultado: loQueSeHizo(suyos).join('; ') || null }]];
  });
  const cuenta = contar(bloques);
  return {
    ...cuenta,
    cumplimiento: calcularCumplimiento(cuenta),
    areas: Object.fromEntries(areas) as ResumenDelDia['areas'],
  };
}
