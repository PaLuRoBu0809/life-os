import { diasEntre, sumarDias, sumarMeses } from '@/shared/fechas/momento';
import { aUnDecimal } from '@/shared/numeros/numero';

import { calcularGrasa } from './fisico';
import { MESES_DE_TENDENCIA } from './fuerza';
import type { Punto } from './metas';

export type MedidaDelDia = {
  readonly fecha: string;
  readonly peso: number | null;
  readonly cintura: number | null;
  readonly cuello: number | null;
};

const DIAS_DE_PROMEDIO = 7;
/** Antes de 2 meses, un cambio puede ser agua o cómo se midió (HU-GYM-24, criterio 3). */
const DIAS_PARA_TENDENCIA = 60;

/** Promedio de los pesos de una semana, hasta el último que se registró (HU-GYM-24, criterio 1). */
export function pesoEn(medidas: readonly MedidaDelDia[], fecha: string): number | null {
  const pesos = medidas.filter((medida) => medida.peso !== null && medida.fecha <= fecha);
  const ultimo = pesos.at(-1);
  if (!ultimo) return null;
  const desde = sumarDias(ultimo.fecha, 1 - DIAS_DE_PROMEDIO);
  const deLaSemana = pesos.filter((medida) => medida.fecha >= desde);
  return aUnDecimal(
    deLaSemana.reduce((suma, { peso }) => suma + (peso ?? 0), 0) / deLaSemana.length,
  );
}

export type Composicion = {
  readonly peso: number;
  /** En %. */
  readonly grasa: number;
  readonly masaMagra: number;
  readonly masaGrasa: number;
};

/** Con el peso promedio y la última cintura y cuello de esa fecha (criterio 2). `null`: falta alguna medida. */
export function composicionEn(
  medidas: readonly MedidaDelDia[],
  estatura: number | null,
  fecha: string,
): Composicion | null {
  const hasta = medidas.filter((medida) => medida.fecha <= fecha);
  const ultima = (cual: 'cintura' | 'cuello') =>
    hasta.findLast((medida) => medida[cual] !== null)?.[cual] ?? null;
  const peso = pesoEn(medidas, fecha);
  const grasa = calcularGrasa({ estatura, cintura: ultima('cintura'), cuello: ultima('cuello') });
  if (peso === null || grasa === null) return null;
  const masaGrasa = aUnDecimal((peso * grasa) / 100);
  return { peso, grasa, masaGrasa, masaMagra: aUnDecimal(peso - masaGrasa) };
}

/** Desde cuándo comparar: hace 3 meses o, si no hay tanto, el primer dato. `null`: no hay 2 meses de datos. */
function baseDeTendencia(fechas: readonly string[], hoy: string): string | null {
  const [primera, ultima] = [fechas[0], fechas.at(-1)];
  if (!primera || !ultima) return null;
  const haceTres = sumarMeses(hoy, -MESES_DE_TENDENCIA);
  const base = primera > haceTres ? primera : haceTres;
  return diasEntre(base, ultima) >= DIAS_PARA_TENDENCIA ? base : null;
}

/** Cuánto cambió cada parte en los últimos 2 o 3 meses. */
export function tendenciaDelCuerpo(
  medidas: readonly MedidaDelDia[],
  estatura: number | null,
  hoy: string,
): { readonly magra: number; readonly grasa: number; readonly porcentaje: number } | null {
  const conContorno = medidas.filter(({ fecha, cintura, cuello }) =>
    cintura !== null || cuello !== null ? composicionEn(medidas, estatura, fecha) !== null : false,
  );
  const base = baseDeTendencia(
    conContorno.map(({ fecha }) => fecha),
    hoy,
  );
  const antes = base && composicionEn(medidas, estatura, base);
  const ahora = composicionEn(medidas, estatura, hoy);
  if (!antes || !ahora) return null;
  return {
    magra: aUnDecimal(ahora.masaMagra - antes.masaMagra),
    grasa: aUnDecimal(ahora.masaGrasa - antes.masaGrasa),
    porcentaje: aUnDecimal(ahora.grasa - antes.grasa),
  };
}

/** Cambio del peso promedio en los últimos 2 o 3 meses. */
export function cambioDePeso(medidas: readonly MedidaDelDia[], hoy: string): number | null {
  const conPeso = medidas.filter(({ peso }) => peso !== null);
  const base = baseDeTendencia(
    conPeso.map(({ fecha }) => fecha),
    hoy,
  );
  const [antes, ahora] = [base && pesoEn(medidas, base), pesoEn(medidas, hoy)];
  return typeof antes === 'number' && ahora !== null ? aUnDecimal(ahora - antes) : null;
}

/** Un punto por semana en los últimos 3 meses. Las semanas sin pesarse no salen. */
export function curvaDePeso(medidas: readonly MedidaDelDia[], hoy: string): readonly Punto[] {
  const desde = sumarMeses(hoy, -MESES_DE_TENDENCIA);
  const puntos: Punto[] = [];
  for (let hasta = hoy; hasta >= desde; hasta = sumarDias(hasta, -DIAS_DE_PROMEDIO)) {
    const semana = medidas.filter(
      ({ fecha, peso }) =>
        peso !== null && fecha <= hasta && fecha > sumarDias(hasta, -DIAS_DE_PROMEDIO),
    );
    const valor = pesoEn(semana, hasta);
    if (valor !== null) puntos.unshift({ fecha: hasta, valor });
  }
  return puntos;
}

const PESAJES_POR_SEMANA = 3;
const DIAS_ENTRE_PESAJES = 2;
const DIAS_ENTRE_CONTORNOS = 14;

/** Qué toca medir hoy: peso 3 mañanas por semana, cintura y cuello cada 2 semanas (HU-GYM-24, criterio 6). */
export function queTocaMedir(
  medidas: readonly MedidaDelDia[],
  hoy: string,
): { readonly peso: boolean; readonly contorno: boolean } {
  const conPeso = medidas.filter(({ peso }) => peso !== null).map(({ fecha }) => fecha);
  const contorno = medidas.findLast(({ cintura, cuello }) => cintura !== null || cuello !== null);
  const deLaSemana = conPeso.filter((fecha) => diasEntre(fecha, hoy) < DIAS_DE_PROMEDIO).length;
  const ultimo = conPeso.at(-1);
  return {
    peso:
      deLaSemana < PESAJES_POR_SEMANA && (!ultimo || diasEntre(ultimo, hoy) >= DIAS_ENTRE_PESAJES),
    contorno: !contorno || diasEntre(contorno.fecha, hoy) >= DIAS_ENTRE_CONTORNOS,
  };
}
