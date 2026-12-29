/** Áreas de la app. Cada una tiene su color (tokens) y su ícono. */
export const AREAS = ['gimnasio', 'proyectos', 'aprendizaje', 'lectura', 'notas', 'metas'] as const;

export type Area = (typeof AREAS)[number];

/** Las que tienen bloques en el calendario y se activan en el primer uso (HU-AJU-02). */
export const AREAS_CON_BLOQUES = ['gimnasio', 'proyectos', 'aprendizaje', 'lectura'] as const;

export type AreaConBloques = (typeof AREAS_CON_BLOQUES)[number];

export const NOMBRE_AREA: Readonly<Record<Area, string>> = {
  gimnasio: 'Gimnasio',
  proyectos: 'Proyectos',
  aprendizaje: 'Aprendizaje',
  lectura: 'Lectura',
  notas: 'Notas',
  metas: 'Metas',
};
