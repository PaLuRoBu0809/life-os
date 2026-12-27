/** Áreas de la app. Cada una tiene su color (tokens) y su ícono. */
export const AREAS = ['gimnasio', 'proyectos', 'aprendizaje', 'lectura', 'notas', 'metas'] as const;

export type Area = (typeof AREAS)[number];

export const NOMBRE_AREA: Readonly<Record<Area, string>> = {
  gimnasio: 'Gimnasio',
  proyectos: 'Proyectos',
  aprendizaje: 'Aprendizaje',
  lectura: 'Lectura',
  notas: 'Notas',
  metas: 'Metas',
};
