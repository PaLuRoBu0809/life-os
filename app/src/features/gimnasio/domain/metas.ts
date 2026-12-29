import { diasEntre, sumarDias, sumarMeses } from '@/shared/fechas/momento';
import { estadoDeAvance, type EstadoDeAvance } from '@/shared/metas/estado';
import { aUnDecimal } from '@/shared/numeros/numero';

export const TIPOS_META = ['fuerza', 'constancia', 'fisico'] as const;
export type TipoMeta = (typeof TIPOS_META)[number];
export const NOMBRE_TIPO_META: Readonly<Record<TipoMeta, string>> = {
  fuerza: 'Fuerza',
  constancia: 'Constancia',
  fisico: 'Físico',
};

export const ESTADOS_META = ['activa', 'pausada', 'cerrada'] as const;
export type EstadoMeta = (typeof ESTADOS_META)[number];

/** Topes para no guardar un dedazo: no limitan ninguna meta posible. */
export const LIMITE_META: Readonly<Record<TipoMeta, number>> = {
  fuerza: 999,
  constancia: 999,
  fisico: 300,
};

export type Punto = { readonly fecha: string; readonly valor: number };

export type Meta = {
  readonly id: string;
  readonly tipo: TipoMeta;
  readonly estado: EstadoMeta;
  /** Solo en las de fuerza. */
  readonly ejercicioId: string | null;
  readonly inicio: string;
  /** Cuánto había al crearla. `null`: aún no se sabía. */
  readonly valorInicial: number | null;
  /** kg de 1RM, ciclos completos o kg de peso. */
  readonly valor: number;
  readonly fecha: string;
  readonly enTotal: boolean;
  /** Niveles que la persona escribió a mano. */
  readonly fijos: readonly Punto[];
};

const DIAS_POR_MES = 365.25 / 12;
export const mesesEntre = (desde: string, hasta: string): number =>
  diasEntre(desde, hasta) / DIAS_POR_MES;

// —— El camino ——

/** De dónde sale, por dónde pasa y a dónde llega. */
export type Camino = {
  readonly inicio: Punto;
  readonly fijos: readonly Punto[];
  readonly fin: Punto;
};

/** Cuánto se espera en una fecha: en línea recta entre los puntos conocidos. */
export function valorEsperado({ inicio, fijos, fin }: Camino, fecha: string): number {
  if (fecha <= inicio.fecha) return inicio.valor;
  let antes = inicio;
  for (const punto of [...fijos, fin]) {
    if (fecha <= punto.fecha) {
      const tramo = diasEntre(antes.fecha, punto.fecha);
      const parte = tramo > 0 ? diasEntre(antes.fecha, fecha) / tramo : 1;
      return antes.valor + (punto.valor - antes.valor) * parte;
    }
    antes = punto;
  }
  return fin.valor;
}

const HORIZONTES = [
  { nivel: 'semestral', meses: 6 },
  { nivel: 'trimestral', meses: 3 },
  { nivel: 'mensual', meses: 1 },
] as const;
export type NivelConFecha = Punto & { readonly nivel: (typeof HORIZONTES)[number]['nivel'] };

/** Un ciclo va completo o no va: a medias no cuenta como esperado. */
const redondear = (tipo: TipoMeta, valor: number): number =>
  tipo === 'constancia' ? Math.floor(valor + 1e-9) : aUnDecimal(valor);

/** El próximo punto de cada nivel que cabe antes de la fecha límite, del más lejano al más cercano (HU-GYM-22). */
export function nivelesDelCamino(
  tipo: TipoMeta,
  camino: Camino,
  hoy: string,
): readonly NivelConFecha[] {
  const niveles: NivelConFecha[] = [];
  for (const { nivel, meses } of HORIZONTES) {
    let veces = 1;
    while (sumarMeses(camino.inicio.fecha, meses * veces) <= hoy) veces += 1;
    const fecha = sumarMeses(camino.inicio.fecha, meses * veces);
    if (fecha >= camino.fin.fecha || niveles.some((otro) => otro.fecha === fecha)) continue;
    niveles.push({ nivel, fecha, valor: redondear(tipo, valorEsperado(camino, fecha)) });
  }
  return niveles;
}

/** Los niveles de después se recalculan desde lo que se puso (HU-GYM-22, criterio 3). */
export const editarNivel = (fijos: readonly Punto[], nuevo: Punto): readonly Punto[] => [
  ...fijos.filter(({ fecha }) => fecha < nuevo.fecha),
  nuevo,
];

// —— Cómo va ——

/** Antes de esto, un día flojo pesaría como un atraso. */
const DIAS_PARA_JUZGAR = 14;

/** `cumplida`: ya llegó. `terminada`: pasó la fecha sin llegar. `recien`: muy pronto para decir. */
export type ComoVa = EstadoDeAvance | 'cumplida' | 'terminada' | 'recien';

export type Medicion = {
  /** De 0 a 1, desde el valor inicial. */
  readonly avance: number;
  /** Lo que debería llevar hoy, en la unidad de la meta. */
  readonly esperado: number;
  readonly comoVa: ComoVa;
};

export function medirMeta(tipo: TipoMeta, camino: Camino, actual: number, hoy: string): Medicion {
  const { inicio, fin } = camino;
  const distancia = fin.valor - inicio.valor;
  // Solo el peso puede ir hacia abajo: menos fuerza nunca es la meta.
  const sentido = tipo === 'fisico' ? Math.sign(distancia) : 1;
  const parte = (valor: number) =>
    distancia === 0 ? 1 : Math.min(1, Math.max(0, (valor - inicio.valor) / distancia));
  const esperado = redondear(tipo, valorEsperado(camino, hoy));
  const cumplida = sentido * (actual - fin.valor) >= 0;
  const avance = cumplida ? 1 : parte(actual);
  const comoVa = (): ComoVa => {
    if (cumplida) return 'cumplida';
    if (hoy > fin.fecha) return 'terminada';
    if (diasEntre(inicio.fecha, hoy) < DIAS_PARA_JUZGAR) return 'recien';
    return estadoDeAvance(avance, parte(esperado));
  };
  return { avance, esperado, comoVa: comoVa() };
}

// —— Qué ritmo pide ——

/** Más lejos que esto no es una fecha útil. */
const MESES_MAXIMOS = 120;

/** Cuándo se llega yendo a tanto por mes. `null`: a ese ritmo no se llega. */
export function fechaDeLlegada(
  actual: number,
  valor: number,
  porMes: number,
  hoy: string,
): string | null {
  const meses = (valor - actual) / porMes;
  if (!Number.isFinite(meses) || meses < 0 || meses > MESES_MAXIMOS) return null;
  return sumarDias(hoy, Math.ceil(meses * DIAS_POR_MES));
}

/** Cuánto hay que cambiar por mes para llegar a tiempo. */
export const ritmoNecesario = (actual: number, valor: number, hoy: string, fecha: string): number =>
  aUnDecimal((valor - actual) / mesesEntre(hoy, fecha));

/** Cuántos ciclos caben hasta esa fecha (HU-GYM-20, criterio 1). */
export const ciclosQueCaben = (hoy: string, fecha: string, duracion: number): number =>
  duracion > 0 ? Math.max(0, Math.floor(diasEntre(hoy, fecha) / duracion)) : 0;
