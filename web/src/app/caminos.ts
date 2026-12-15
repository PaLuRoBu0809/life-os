export const CAMINOS = { HOY: '/', AREAS: '/areas', NUEVO_HABITO: '/habitos/nuevo', CUENTA: '/cuenta' } as const;

/** Parámetro de búsqueda con el área preseleccionada en el asistente. */
export const PARAMETRO_AREA = 'area';

export const caminoNuevoHabito = (areaId?: string): string =>
  areaId ? `${CAMINOS.NUEVO_HABITO}?${new URLSearchParams({ [PARAMETRO_AREA]: areaId }).toString()}` : CAMINOS.NUEVO_HABITO;
