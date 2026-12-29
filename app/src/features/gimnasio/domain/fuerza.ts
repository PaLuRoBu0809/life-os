import { diasEntre, sumarMeses } from '@/shared/fechas/momento';
import { aUnDecimal } from '@/shared/numeros/numero';

import { mesesEntre, type Punto } from './metas';

/** Una sesión floja no baja la marca actual: es la mejor de las últimas 3. */
const SESIONES_QUE_MIRA = 3;
export const SESIONES_PARA_RITMO = 3;
const DIAS_PARA_RITMO = 14;
export const SESIONES_PARA_ESTANCARSE = 3;
export const MESES_DE_TENDENCIA = 3;

/** El 1RM que se tenía en una fecha. `sesiones`: el mejor de cada una, de la más vieja a la más nueva. */
export function unoRmEn(sesiones: readonly Punto[], fecha: string): number | null {
  const ultimas = sesiones.filter((sesion) => sesion.fecha <= fecha).slice(-SESIONES_QUE_MIRA);
  return ultimas.length > 0 ? Math.max(...ultimas.map(({ valor }) => valor)) : null;
}

/** Cuántas sesiones van sin superar la mejor marca de los últimos 3 meses. */
export function sesionesSinSubir(sesiones: readonly Punto[], hoy: string): number {
  const desde = sumarMeses(hoy, -MESES_DE_TENDENCIA);
  const recientes = sesiones.filter(({ fecha }) => fecha >= desde).map(({ valor }) => valor);
  if (recientes.length === 0) return 0;
  return recientes.length - 1 - recientes.indexOf(Math.max(...recientes));
}

export type Fuerza = {
  readonly actual: number;
  /** En los últimos 3 meses, o desde la primera sesión si es más reciente. `null`: hay una sola. */
  readonly cambio: number | null;
  readonly desde: string;
  /** kg por mes. `null`: hacen falta 3 sesiones en 2 semanas o más. */
  readonly ritmo: number | null;
  readonly sesiones: number;
  readonly sinSubir: number;
};

/** HU-GYM-19, criterio 3 y HU-GYM-23, criterios 1 y 3. `null`: ninguna serie da 1RM. */
export function medirFuerza(sesiones: readonly Punto[], hoy: string): Fuerza | null {
  const [primera] = sesiones;
  const actual = unoRmEn(sesiones, hoy);
  if (!primera || actual === null) return null;
  const haceTres = sumarMeses(hoy, -MESES_DE_TENDENCIA);
  const antes = unoRmEn(sesiones, haceTres);
  const desde = antes === null ? primera.fecha : haceTres;
  const cambio = aUnDecimal(actual - (antes ?? primera.valor));
  const conRitmo =
    sesiones.length >= SESIONES_PARA_RITMO && diasEntre(desde, hoy) >= DIAS_PARA_RITMO;
  return {
    actual,
    cambio: sesiones.length > 1 ? cambio : null,
    desde,
    ritmo: conRitmo ? aUnDecimal(cambio / mesesEntre(desde, hoy)) : null,
    sesiones: sesiones.length,
    sinSubir: sesionesSinSubir(sesiones, hoy),
  };
}

/** La curva de un ejercicio en los últimos 3 meses. */
export const curvaReciente = (puntos: readonly Punto[], hoy: string): readonly Punto[] => {
  const desde = sumarMeses(hoy, -MESES_DE_TENDENCIA);
  return puntos.filter(({ fecha }) => fecha >= desde);
};

export type TotalDeFuerza = {
  readonly actual: number;
  readonly cambio: number | null;
  readonly curva: readonly Punto[];
};

/** La suma del 1RM de varios ejercicios (HU-GYM-19, criterio 6). Empieza cuando todos tienen marca: si no, daría un salto. */
export function sumarFuerza(
  ejercicios: readonly (readonly Punto[])[],
  hoy: string,
): TotalDeFuerza | null {
  const conMarca = ejercicios.filter((sesiones) => sesiones.length > 0);
  if (conMarca.length === 0) return null;
  const sumar = (fecha: string) =>
    aUnDecimal(conMarca.reduce((suma, sesiones) => suma + (unoRmEn(sesiones, fecha) ?? 0), 0));
  const desde =
    conMarca
      .map((sesiones) => sesiones[0]?.fecha ?? '')
      .sort()
      .at(-1) ?? hoy;
  const fechas = [...new Set(conMarca.flat().map(({ fecha }) => fecha))].sort();
  const puntos = fechas
    .filter((fecha) => fecha >= desde)
    .map((fecha) => ({ fecha, valor: sumar(fecha) }));
  const haceTres = sumarMeses(hoy, -MESES_DE_TENDENCIA);
  const base = haceTres > desde ? haceTres : desde;
  return {
    actual: sumar(hoy),
    cambio: puntos.length > 1 ? aUnDecimal(sumar(hoy) - sumar(base)) : null,
    curva: curvaReciente(puntos, hoy),
  };
}

export type RecordDelMes = Punto & { readonly ejercicioId: string };

/** El último récord de este mes en cada ejercicio, del más nuevo al más viejo (HU-GYM-23, criterio 6). */
export function recordsDelMes(
  marcas: ReadonlyMap<string, readonly Punto[]>,
  hoy: string,
): readonly RecordDelMes[] {
  const mes = hoy.slice(0, 7);
  return [...marcas]
    .flatMap(([ejercicioId, sesiones]) => {
      // La primera vez no es récord: no hay marca que superar.
      const record = sesiones.findLast(
        ({ fecha, valor }, i) =>
          i > 0 &&
          fecha.startsWith(mes) &&
          sesiones.slice(0, i).every((anterior) => anterior.valor < valor),
      );
      return record ? [{ ejercicioId, fecha: record.fecha, valor: record.valor }] : [];
    })
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}
