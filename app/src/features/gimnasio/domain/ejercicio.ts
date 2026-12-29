export const GRUPOS = [
  'pecho',
  'espalda',
  'hombro',
  'biceps',
  'triceps',
  'cuadriceps',
  'femoral',
  'gluteo',
  'pantorrilla',
  'abdomen',
] as const;
export type Grupo = (typeof GRUPOS)[number];

export const NOMBRE_GRUPO: Readonly<Record<Grupo, string>> = {
  pecho: 'Pecho',
  espalda: 'Espalda',
  hombro: 'Hombro',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  cuadriceps: 'Cuádriceps',
  femoral: 'Femoral',
  gluteo: 'Glúteo',
  pantorrilla: 'Pantorrilla',
  abdomen: 'Abdomen',
};

/** Valores sugeridos de un ejercicio nuevo (HU-GYM-04). Todos se editan. */
export const SUGERIDO = { series: 3, descanso: 120, incremento: 2.5 } as const;
export const SERIES = { minimo: 1, maximo: 20 } as const;
export const DESCANSO = { minimo: 5, maximo: 900 } as const;
export const INCREMENTO_MAXIMO = 50;

export type Ejercicio = {
  readonly id: string;
  readonly nombre: string;
  readonly grupo: Grupo;
  readonly secundario: Grupo | null;
  /** Descanso objetivo, en segundos. */
  readonly descanso: number;
  /** Falso: el cronómetro cuenta igual, pero no vibra (HU-GYM-05). */
  readonly vibrar: boolean;
  /** Kilos que suma o resta cada toque de − / +. */
  readonly incremento: number;
};

/** Un ejercicio dentro de una rutina. */
export type EjercicioDeRutina = { readonly ejercicio: Ejercicio; readonly series: number };

/** Se pueden elegir dos grupos: el primero es el principal. Tocar uno elegido lo quita. */
export function elegirGrupo(elegidos: readonly Grupo[], grupo: Grupo): readonly Grupo[] {
  if (elegidos.includes(grupo)) return elegidos.filter((otro) => otro !== grupo);
  return [...elegidos.slice(0, 1), grupo];
}

const PALABRAS_SUELTAS = new Set(['de', 'del', 'con', 'en', 'el', 'la', 'los', 'las', 'a', 'al']);

const palabras = (nombre: string): readonly string[] =>
  nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9ñ]+/)
    .filter((palabra) => palabra && !PALABRAS_SUELTAS.has(palabra))
    // "elevaciones laterales" y "elevación lateral" son lo mismo.
    .map((palabra) => palabra.replace(/(?<=.{3})e?s$/, ''));

/** "press banca" y "Press de banca" son el mismo (HU-GYM-04, criterio 5). */
export const esElMismo = (uno: string, otro: string): boolean => {
  const [a, b] = [palabras(uno), palabras(otro)];
  return a.length > 0 && [...a].sort().join() === [...b].sort().join();
};

/** Los que coinciden con lo escrito, primero el que parece el mismo. Sin texto, todos. */
export function buscarEjercicios<T extends { readonly nombre: string }>(
  ejercicios: readonly T[],
  texto: string,
): readonly T[] {
  const buscadas = palabras(texto);
  return ejercicios
    .filter(({ nombre }) => {
      const suyas = palabras(nombre);
      return buscadas.every((buscada) => suyas.some((suya) => suya.startsWith(buscada)));
    })
    .sort((a, b) => Number(esElMismo(b.nombre, texto)) - Number(esElMismo(a.nombre, texto)));
}

/** 150 → "2:30". */
export const formatearDescanso = (segundos: number): string =>
  `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;

/** "2:30" o "2" (minutos) en segundos. `null` si no se entiende o se sale del rango. */
export function leerDescanso(texto: string): number | null {
  const partes = /^(\d{1,2})(?::([0-5]\d))?$/.exec(texto.trim());
  if (!partes) return null;
  const segundos = Number(partes[1]) * 60 + Number(partes[2] ?? 0);
  return segundos >= DESCANSO.minimo && segundos <= DESCANSO.maximo ? segundos : null;
}
