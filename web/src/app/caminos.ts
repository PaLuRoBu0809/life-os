export const CAMINOS = {
  HOY: '/',
  AREAS: '/areas',
  NUEVO_HABITO: '/habitos/nuevo',
  CHECK_IN: '/check-in/:habitoId',
  CUENTA: '/cuenta',
  RUTINAS: '/fuerza/rutinas',
  SESION_FUERZA: '/fuerza/sesion/:habitoId',
  PROGRESO: '/progreso',
  MAS: '/mas',
  MINDSET: '/progreso/mindset',
  NOTAS: '/notas',
  PROYECTOS: '/proyectos',
  PROYECTO: '/proyectos/:proyectoId',
  HABILIDADES: '/habilidades',
  REPASOS: '/repasos',
  METAS: '/metas',
  REVISION: '/revision',
  BIBLIOTECA: '/lectura/libros',
  LIBRO: '/lectura/libros/:libroId',
} as const;

/** Parámetro de búsqueda con el área preseleccionada en el asistente. */
export const PARAMETRO_AREA = 'area';

export const caminoNuevoHabito = (areaId?: string): string =>
  areaId ? `${CAMINOS.NUEVO_HABITO}?${new URLSearchParams({ [PARAMETRO_AREA]: areaId }).toString()}` : CAMINOS.NUEVO_HABITO;

export const caminoCheckIn = (habitoId: string): string => CAMINOS.CHECK_IN.replace(':habitoId', encodeURIComponent(habitoId));

export const caminoSesionFuerza = (habitoId: string): string => CAMINOS.SESION_FUERZA.replace(':habitoId', encodeURIComponent(habitoId));

export const caminoLibro = (libroId: string): string => CAMINOS.LIBRO.replace(':libroId', encodeURIComponent(libroId));

export const caminoProyecto = (proyectoId: string): string => CAMINOS.PROYECTO.replace(':proyectoId', encodeURIComponent(proyectoId));
