/** Antes de esta hora sigue siendo la noche anterior: abrir la app no empieza el día. */
const FIN_DE_LA_MADRUGADA = 4 * 60;

export type Version = 'completa' | 'corta';

type Situacion = {
  readonly estado: 'pendiente' | 'en_curso' | 'cerrado';
  /** Minuto actual del día. */
  readonly ahora: number;
  /** Hasta qué hora sale completa (12:00 de fábrica, editable). */
  readonly limite: number;
  /** Desde esta hora el día se cierra: ya no se organiza (HU-HOY-13). */
  readonly cierre: number;
  /** Sin áreas no hay nada que organizar. */
  readonly conAreas: boolean;
};

/** Qué Organiza tu día toca al abrir la app; `null` si ninguno (HU-HOY-01). */
export function versionDe({ estado, ahora, limite, cierre, conAreas }: Situacion): Version | null {
  if (!conAreas || estado !== 'pendiente') return null;
  if (ahora < FIN_DE_LA_MADRUGADA || ahora >= cierre) return null;
  return ahora < limite ? 'completa' : 'corta';
}
