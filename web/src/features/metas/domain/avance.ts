// Avance automático de las metas (HU-72; ADR 0017). Puro, con `contracts/vectores-metas.json`.
import { esquemaMedicionResultado, porcentajeDeResultado, TIPOS_DE_MEDICION } from '@/features/tipos';
import { estaEntre } from '@/shared/fechas.ts';
import { esquemaMedicionDeMeta, TIPOS_DE_MEDICION_DE_META, type Meta } from './meta.ts';

export interface CheckInParaMeta {
  readonly habitoId: string;
  readonly fecha: string;
  readonly estado: string;
}

const ESTADO_HECHO = 'HECHO';
const tope = (valor: number): number => Math.min(100, Math.max(0, Math.round(valor)));

const hijasDe = (meta: Pick<Meta, 'id'>, metas: readonly Meta[]): readonly Meta[] => metas.filter((otra) => otra.padreId === meta.id && otra.archivadoEn === null);

/**
 * % de avance de 0 a 100, o null si aún no se puede calcular. Cerrada: su % final, que ya no cambia.
 * Conteo: check-ins HECHO del hábito en el periodo / meta. Promedio de hijas (o sin medición propia, u OKR): el
 * promedio de las hijas que tienen avance. Resultado clave de Proyecto: su % (HU-63).
 */
export function avanceDeMeta(meta: Meta, metas: readonly Meta[], checkIns: readonly CheckInParaMeta[], visitadas: ReadonlySet<string> = new Set()): number | null {
  if (meta.cerradoEn !== null && meta.avanceFinal !== null) return meta.avanceFinal;

  const medicion = esquemaMedicionDeMeta.safeParse(meta.medicion).data;
  if (medicion?.tipo === TIPOS_DE_MEDICION_DE_META.CONTEO_CHECK_INS) {
    const hechos = new Set(checkIns.filter((checkIn) => checkIn.habitoId === medicion.habitoId && checkIn.estado === ESTADO_HECHO && estaEntre(checkIn.fecha, meta.inicio, meta.fin)).map((checkIn) => checkIn.fecha)).size;
    return tope((hechos / medicion.meta) * 100);
  }

  const resultadoClave = esquemaMedicionResultado.safeParse(meta.medicion).data;
  if (resultadoClave?.tipo === TIPOS_DE_MEDICION.RESULTADO_CLAVE) return porcentajeDeResultado(resultadoClave);

  if (visitadas.has(meta.id)) return null;
  const conVisita = new Set([...visitadas, meta.id]);
  const avances = hijasDe(meta, metas).flatMap((hija) => {
    const avance = avanceDeMeta(hija, metas, checkIns, conVisita);
    return avance === null ? [] : [avance];
  });
  if (avances.length === 0) return null;
  return tope(avances.reduce((total, avance) => total + avance, 0) / avances.length);
}

export interface MetaPorCerrar {
  readonly id: string;
  readonly avanceFinal: number;
}

/** Metas cuyo periodo ya terminó y aún no se cierran: se guardan con su % final (HU-72). */
export function metasPorCerrar(metas: readonly Meta[], checkIns: readonly CheckInParaMeta[], hoy: string): readonly MetaPorCerrar[] {
  return metas
    .filter((meta) => meta.cerradoEn === null && meta.archivadoEn === null && meta.fin < hoy)
    .map((meta) => ({ id: meta.id, avanceFinal: avanceDeMeta(meta, metas, checkIns) ?? 0 }));
}
