// OKR trimestral (HU-63, ADR 0017). Puro. El OKR es un `objetivo` TRIMESTRAL con `medicion.tipo = 'OKR'` y
// sus resultados clave son hijos con `medicion.tipo = 'RESULTADO_CLAVE'` (P-31).
import { z } from 'zod';
import { redondear } from '../../domain/comunes.ts';

export const MINIMO_DE_RESULTADOS = 2;
export const MAXIMO_DE_RESULTADOS = 4;
export const MENSAJE_RESULTADOS = 'Usa de 2 a 4 resultados clave';

export const TIPOS_DE_MEDICION = { OKR: 'OKR', RESULTADO_CLAVE: 'RESULTADO_CLAVE' } as const;

const esquemaPunto = z.object({ fecha: z.string(), actual: z.number() });

export const esquemaMedicionResultado = z
  .object({
    tipo: z.literal(TIPOS_DE_MEDICION.RESULTADO_CLAVE),
    inicial: z.number({ error: 'Escribe el valor inicial' }),
    meta: z.number({ error: 'Escribe la meta' }),
    actual: z.number(),
    unidad: z.string().trim().max(20).default(''),
    /** Cada actualización de `actual`; sirve para ver si el resultado "se mueve" (HU-64). */
    historial: z.array(esquemaPunto).default([]),
  })
  .refine((medicion) => medicion.meta !== medicion.inicial, { message: 'La meta debe ser distinta del valor inicial', path: ['meta'] });
export type MedicionResultado = z.infer<typeof esquemaMedicionResultado>;

export const esquemaNuevoResultado = z.object({
  resultado: z.string().trim().min(1, 'Escribe el resultado clave').max(200, 'Máximo 200 caracteres'),
  inicial: z.number({ error: 'Escribe el valor inicial' }),
  meta: z.number({ error: 'Escribe la meta' }),
  unidad: z.string().trim().max(20, 'Máximo 20 caracteres'),
});

export const esquemaNuevoOkr = z.object({
  objetivo: z.string().trim().min(1, 'Escribe el objetivo').max(200, 'Máximo 200 caracteres'),
  resultados: z
    .array(esquemaNuevoResultado.refine((resultado) => resultado.meta !== resultado.inicial, { message: 'La meta debe ser distinta del valor inicial', path: ['meta'] }))
    .min(MINIMO_DE_RESULTADOS, MENSAJE_RESULTADOS)
    .max(MAXIMO_DE_RESULTADOS, MENSAJE_RESULTADOS),
});
export type NuevoOkr = z.infer<typeof esquemaNuevoOkr>;

export interface ResultadoClave {
  readonly id: string;
  readonly resultado: string;
  readonly medicion: MedicionResultado;
}

export interface Okr {
  readonly id: string;
  readonly objetivo: string;
  readonly periodoInicio: string;
  readonly periodoFin: string;
  readonly resultados: readonly ResultadoClave[];
}

/** % logrado de un resultado clave, de 0 a 100 (sirve igual si la meta es bajar). */
export function porcentajeDeResultado(medicion: Pick<MedicionResultado, 'inicial' | 'meta' | 'actual'>): number {
  const recorrido = medicion.meta - medicion.inicial;
  if (recorrido === 0) return 0;
  return Math.min(100, Math.max(0, Math.round(((medicion.actual - medicion.inicial) / recorrido) * 100)));
}

/** % del objetivo = promedio de sus resultados clave (HU-63), con 1 decimal. */
export function porcentajeDeOkr(resultados: readonly Pick<ResultadoClave, 'medicion'>[]): number | null {
  if (resultados.length === 0) return null;
  return redondear(resultados.reduce((total, resultado) => total + porcentajeDeResultado(resultado.medicion), 0) / resultados.length, 1);
}

/** Trimestre calendario de una fecha local: 2026-12-16 → 2026-10-01 a 2026-12-31. */
export function trimestreDe(fecha: string): { readonly inicio: string; readonly fin: string } {
  const [anio = 0, mes = 1] = fecha.split('-').map(Number);
  const primerMes = Math.floor((mes - 1) / 3) * 3 + 1;
  const ultimoMes = primerMes + 2;
  const ultimoDia = new Date(Date.UTC(anio, ultimoMes, 0)).getUTCDate();
  const dos = (numero: number) => String(numero).padStart(2, '0');
  return { inicio: `${anio}-${dos(primerMes)}-01`, fin: `${anio}-${dos(ultimoMes)}-${dos(ultimoDia)}` };
}

/** Nueva medición al actualizar el valor actual: guarda el punto en el historial (uno por día). */
export function actualizarResultado(medicion: MedicionResultado, actual: number, fecha: string): MedicionResultado {
  return { ...medicion, actual, historial: [...medicion.historial.filter((punto) => punto.fecha !== fecha), { fecha, actual }].sort((a, b) => a.fecha.localeCompare(b.fecha)) };
}

/** Valor del resultado en una fecha según su historial (el último punto hasta esa fecha, o el inicial). */
export function valorEn(medicion: Pick<MedicionResultado, 'inicial' | 'historial'>, fecha: string): number {
  const anteriores = medicion.historial.filter((punto) => punto.fecha <= fecha);
  return anteriores.at(-1)?.actual ?? medicion.inicial;
}
