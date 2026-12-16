// Scorecard semanal de 13 semanas (HU-64; vectores-proyecto.json). Puro.
import { z } from 'zod';
import { lunesDeLaSemana, sumarDias } from '@/shared/fechas.ts';
import { redondear } from '../../domain/comunes.ts';
import { valorEn, type ResultadoClave } from './okr.ts';
import { ACERCA_META, type AcercaMeta } from './tipo.ts';

export const SEMANAS_DEL_SCORECARD = 13;
export const SEMANAS_PARA_REVISAR_ESTRATEGIA = 4;
export const SEMANAS_PARA_SUBIR_META = 8;
export const MENSAJE_ESTRATEGIA = 'Los indicadores van bien y el resultado no se mueve: revisa la estrategia';

export const FUENTES_DE_INDICADOR = {
  HORAS_PROFUNDAS: 'HORAS_PROFUNDAS',
  DIAS_CON_AVANCE: 'DIAS_CON_AVANCE',
  ACERCA_META: 'ACERCA_META',
  MANUAL: 'MANUAL',
} as const;
export type FuenteDeIndicador = (typeof FUENTES_DE_INDICADOR)[keyof typeof FUENTES_DE_INDICADOR];

export const NOMBRE_DE_FUENTE: Readonly<Record<FuenteDeIndicador, string>> = {
  HORAS_PROFUNDAS: 'Horas de trabajo profundo en la semana',
  DIAS_CON_AVANCE: 'Días con check-in de avance',
  ACERCA_META: 'Check-ins que me acercan a la meta',
  MANUAL: 'Lo anoto yo cada semana',
};

export const esquemaFormula = z.object({ fuente: z.enum(FUENTES_DE_INDICADOR) });

export const esquemaNuevoIndicador = z.object({
  nombre: z.string().trim().min(1, 'Escribe el indicador').max(80, 'Máximo 80 caracteres'),
  fuente: z.enum(FUENTES_DE_INDICADOR),
  meta: z.number({ error: 'Escribe la meta' }).min(0, 'No puede ser negativa'),
  direccion: z.enum({ MAS: 'MAS', MENOS: 'MENOS' }),
});
export type NuevoIndicador = z.infer<typeof esquemaNuevoIndicador>;

export interface Indicador extends NuevoIndicador {
  readonly id: string;
  readonly proyectoId: string;
  /** Valores anotados a mano por lunes (`AAAA-MM-DD`). */
  readonly manuales: ReadonlyMap<string, number>;
}

export interface CheckInDeConstruccion {
  readonly fecha: string;
  readonly horasProfundas: number;
  readonly acercaMeta: AcercaMeta | null;
}

export const COLORES_DE_SEMANA = { VERDE: 'VERDE', ROJO: 'ROJO', SIN_DATO: 'SIN_DATO' } as const;
export type ColorDeSemana = (typeof COLORES_DE_SEMANA)[keyof typeof COLORES_DE_SEMANA];

export interface SemanaDeIndicador {
  readonly semana: string;
  readonly valor: number | null;
  readonly color: ColorDeSemana;
}

/** Valor del indicador en la semana que empieza el lunes `semana`; null si es manual y no se anotó. */
export function valorDeLaSemana(indicador: Pick<Indicador, 'fuente' | 'manuales'>, checkIns: readonly CheckInDeConstruccion[], semana: string): number | null {
  if (indicador.fuente === FUENTES_DE_INDICADOR.MANUAL) return indicador.manuales.get(semana) ?? null;
  const domingo = sumarDias(semana, 6);
  const deLaSemana = checkIns.filter((checkIn) => checkIn.fecha >= semana && checkIn.fecha <= domingo);
  if (indicador.fuente === FUENTES_DE_INDICADOR.HORAS_PROFUNDAS) return redondear(deLaSemana.reduce((total, checkIn) => total + checkIn.horasProfundas, 0), 1);
  if (indicador.fuente === FUENTES_DE_INDICADOR.DIAS_CON_AVANCE) return new Set(deLaSemana.map((checkIn) => checkIn.fecha)).size;
  return deLaSemana.filter((checkIn) => checkIn.acercaMeta === ACERCA_META.SI).length;
}

export function colorDe(valor: number | null, meta: number, direccion: NuevoIndicador['direccion']): ColorDeSemana {
  if (valor === null) return COLORES_DE_SEMANA.SIN_DATO;
  const cumple = direccion === 'MAS' ? valor >= meta : valor <= meta;
  return cumple ? COLORES_DE_SEMANA.VERDE : COLORES_DE_SEMANA.ROJO;
}

/** Lunes de las 13 semanas que terminan en la semana de `hoy`, de la más antigua a la actual. */
export const semanasHasta = (hoy: string, cuantas = SEMANAS_DEL_SCORECARD): readonly string[] =>
  Array.from({ length: cuantas }, (_, indice) => sumarDias(lunesDeLaSemana(hoy), (indice - cuantas + 1) * 7));

export function historialDeIndicador(indicador: Indicador, checkIns: readonly CheckInDeConstruccion[], hoy: string): readonly SemanaDeIndicador[] {
  return semanasHasta(hoy).map((semana) => {
    const valor = valorDeLaSemana(indicador, checkIns, semana);
    return { semana, valor, color: colorDe(valor, indicador.meta, indicador.direccion) };
  });
}

/** Semanas cerradas (sin la actual, que aún no termina) desde la más reciente hacia atrás. */
const cerradas = (historial: readonly SemanaDeIndicador[]): readonly SemanaDeIndicador[] => historial.slice(0, -1).reverse();

const verdesSeguidas = (historial: readonly SemanaDeIndicador[]): number => {
  let cuenta = 0;
  for (const semana of cerradas(historial)) {
    if (semana.color !== COLORES_DE_SEMANA.VERDE) break;
    cuenta += 1;
  }
  return cuenta;
};

/** HU-64: 8 semanas cerradas seguidas en verde → sugerir subir la meta. */
export const sugiereSubirMeta = (historial: readonly SemanaDeIndicador[]): boolean => verdesSeguidas(historial) >= SEMANAS_PARA_SUBIR_META;

/** La última semana cerrada en rojo (pasa a la lista de problemas al cerrar la revisión). */
export function semanaEnRojo(historial: readonly SemanaDeIndicador[]): string | null {
  const [ultima] = cerradas(historial);
  return ultima?.color === COLORES_DE_SEMANA.ROJO ? ultima.semana : null;
}

/**
 * HU-64: todos los indicadores llevan 4 semanas cerradas en verde y ningún resultado clave se movió en ese
 * tiempo → "revisa la estrategia".
 */
export function revisaLaEstrategia(historiales: readonly (readonly SemanaDeIndicador[])[], resultados: readonly Pick<ResultadoClave, 'medicion'>[], hoy: string): boolean {
  if (historiales.length === 0 || resultados.length === 0) return false;
  if (!historiales.every((historial) => verdesSeguidas(historial) >= SEMANAS_PARA_REVISAR_ESTRATEGIA)) return false;
  const desde = sumarDias(lunesDeLaSemana(hoy), -SEMANAS_PARA_REVISAR_ESTRATEGIA * 7);
  return resultados.every((resultado) => valorEn(resultado.medicion, hoy) === valorEn(resultado.medicion, sumarDias(desde, -1)));
}

export interface ProblemaEnRojo {
  readonly proyectoId: string;
  readonly indicadorId: string;
  readonly semana: string;
  readonly descripcion: string;
}

export const describirRojo = (nombre: string, semana: string): string => `${nombre} en rojo la semana del ${semana}`;

/** Indicadores en rojo la última semana cerrada: la revisión semanal los pasa a problemas al cerrar (HU-64, HU-40). */
export function problemasEnRojo(
  proyectos: readonly { readonly id: string; readonly registros: readonly CheckInDeConstruccion[] }[],
  indicadores: readonly Indicador[],
  hoy: string,
): readonly ProblemaEnRojo[] {
  return indicadores.flatMap((indicador) => {
    const proyecto = proyectos.find((actual) => actual.id === indicador.proyectoId);
    if (!proyecto) return [];
    const semana = semanaEnRojo(historialDeIndicador(indicador, proyecto.registros, hoy));
    return semana === null ? [] : [{ proyectoId: proyecto.id, indicadorId: indicador.id, semana, descripcion: describirRojo(indicador.nombre, semana) }];
  });
}
