// Métricas del tipo Personalizado (HU-15, P-10). Una fila de `metrica_personalizada` por métrica.
import { z } from 'zod';
import { DIRECCIONES_DE_KPI, type DireccionKpi } from '../../domain/contrato.ts';
import { LARGO_MAXIMO_TEXTO, MAXIMO_OPCIONES, type DatosPersonalizado } from './esquema.ts';

export const FORMAS_DE_METRICA = ['NUMERO', 'DURACION', 'SI_NO', 'ESCALA', 'TEXTO', 'LISTA'] as const;
export type FormaDeMetrica = (typeof FORMAS_DE_METRICA)[number];

export const NOMBRE_DE_FORMA: Readonly<Record<FormaDeMetrica, string>> = {
  NUMERO: 'Número',
  DURACION: 'Duración (min)',
  SI_NO: 'Sí / no',
  ESCALA: 'Escala 1–5',
  TEXTO: 'Texto',
  LISTA: 'Lista de opciones',
};

export const PERIODOS_DE_METRICA = ['DIARIO', 'SEMANAL', 'MENSUAL'] as const;
export type PeriodoDeMetrica = (typeof PERIODOS_DE_METRICA)[number];

export const NOMBRE_DE_PERIODO: Readonly<Record<PeriodoDeMetrica, string>> = {
  DIARIO: 'Al día',
  SEMANAL: 'A la semana',
  MENSUAL: 'Al mes',
};

/** Días que abarca cada periodo, contando hoy. */
export const DIAS_DEL_PERIODO: Readonly<Record<PeriodoDeMetrica, number>> = { DIARIO: 1, SEMANAL: 7, MENSUAL: 30 };

export const NOMBRE_DE_DIRECCION: Readonly<Record<DireccionKpi, string>> = {
  MAS: 'Más es mejor',
  MENOS: 'Menos es mejor',
  RANGO: 'Dentro de un rango',
};

export const ESCALA_MINIMA = 1;
export const ESCALA_MAXIMA = 5;
export const MAXIMO_METRICAS = 8;

const numeroDelRango = z.number({ error: 'Escribe el mínimo y el máximo del rango' }).finite();

export const esquemaMetrica = z
  .object({
    id: z.uuid(),
    nombre: z.string().trim().min(1, 'Ponle nombre a la métrica').max(60, 'Máximo 60 caracteres'),
    forma: z.enum(FORMAS_DE_METRICA),
    unidad: z.string().trim().max(20, 'Máximo 20 caracteres'),
    meta: z.number({ error: 'Escribe un número' }).finite().nullable(),
    periodo: z.enum(PERIODOS_DE_METRICA),
    direccion: z.enum(DIRECCIONES_DE_KPI),
    rango: z.tuple([numeroDelRango, numeroDelRango]).nullable(),
    opciones: z.array(z.string().trim().min(1).max(LARGO_MAXIMO_TEXTO)).max(MAXIMO_OPCIONES),
    principal: z.boolean(),
  })
  .refine((metrica) => metrica.direccion !== 'RANGO' || metrica.rango !== null, {
    message: 'Escribe el mínimo y el máximo del rango',
    path: ['rango'],
  })
  .refine((metrica) => metrica.rango === null || metrica.rango[1] >= metrica.rango[0], {
    message: 'El máximo no puede ser menor que el mínimo',
    path: ['rango'],
  })
  .refine((metrica) => metrica.forma !== 'LISTA' || metrica.opciones.length >= 2, {
    message: 'Escribe al menos 2 opciones',
    path: ['opciones'],
  });

export type Metrica = z.infer<typeof esquemaMetrica>;

export const esquemaMetricas = z
  .array(esquemaMetrica)
  .min(1, 'Agrega al menos una métrica')
  .max(MAXIMO_METRICAS, `Máximo ${MAXIMO_METRICAS} métricas`)
  .refine((metricas) => metricas.filter((metrica) => metrica.principal).length === 1, {
    message: 'Marca una métrica como principal',
  });

/** Config del tipo: las métricas del hábito, en orden. */
export const esquemaConfigPersonalizado = z.object({ metricas: z.array(esquemaMetrica) });
export type ConfigPersonalizado = z.infer<typeof esquemaConfigPersonalizado>;

export const metricaNueva = (id: string, principal: boolean): Metrica => ({
  id,
  nombre: '',
  forma: 'NUMERO',
  unidad: '',
  meta: null,
  periodo: 'SEMANAL',
  direccion: 'MAS',
  rango: null,
  opciones: [],
  principal,
});

/** La métrica que manda en Hoy: la marcada como principal o, si no hay, la primera. */
export const metricaPrincipal = (metricas: readonly Metrica[]): Metrica | null =>
  metricas.find((metrica) => metrica.principal) ?? metricas[0] ?? null;

function esquemaDeValor(metrica: Metrica): z.ZodType<DatosPersonalizado['valores'][string]> {
  switch (metrica.forma) {
    case 'NUMERO':
      return z.number({ error: `${metrica.nombre}: escribe un número` }).finite();
    case 'DURACION':
      return z.number({ error: `${metrica.nombre}: escribe los minutos` }).int('Usa minutos enteros').min(0, `${metrica.nombre}: no puede ser negativo`);
    case 'SI_NO':
      return z.boolean();
    case 'ESCALA':
      return z.number().int().min(ESCALA_MINIMA, `${metrica.nombre}: de 1 a 5`).max(ESCALA_MAXIMA, `${metrica.nombre}: de 1 a 5`);
    case 'TEXTO':
      return z.string().trim().max(LARGO_MAXIMO_TEXTO, `Máximo ${LARGO_MAXIMO_TEXTO} caracteres`);
    case 'LISTA':
      return z.string().refine((opcion) => metrica.opciones.includes(opcion), `${metrica.nombre}: elige una opción de la lista`);
  }
}

/** Esquema de `check_in.datos` construido desde las métricas del hábito (P-10). Ninguna es obligatoria. */
export function construirEsquemaDeDatos(metricas: readonly Metrica[]) {
  return z.object({
    valores: z.object(Object.fromEntries(metricas.map((metrica) => [metrica.id, esquemaDeValor(metrica).optional()]))).strict(),
  });
}

/** Valida los datos del check-in; devuelve el primer mensaje de error o null. */
export function validarDatos(metricas: readonly Metrica[], datos: DatosPersonalizado): string | null {
  const resultado = construirEsquemaDeDatos(metricas).safeParse(datos);
  return resultado.success ? null : (resultado.error.issues[0]?.message ?? 'Revisa los valores');
}
