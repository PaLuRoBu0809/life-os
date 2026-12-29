/** Pasos para configurar Gimnasio, en orden (HU-GYM-01). */
export const PASOS_DEL_ASISTENTE = ['datos', 'rutinas', 'ciclo', 'inicio', 'metas'] as const;
export type PasoDelAsistente = (typeof PASOS_DEL_ASISTENTE)[number];

export const NOMBRE_PASO: Readonly<Record<PasoDelAsistente, string>> = {
  datos: 'datos y fase',
  rutinas: 'rutinas',
  ciclo: 'ciclo',
  inicio: 'paso inicial',
  metas: 'metas sugeridas',
};

/** Lo pendiente se deduce de lo que ya existe: saltar un paso no necesita guardarse. */
export const pasosPendientes = (
  hechos: Readonly<Record<PasoDelAsistente, boolean>>,
): readonly PasoDelAsistente[] => PASOS_DEL_ASISTENTE.filter((paso) => !hechos[paso]);
