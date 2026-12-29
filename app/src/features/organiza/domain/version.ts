/** Antes de esta hora sigue siendo la noche anterior: abrir la app no empieza el día. */
const FIN_DE_LA_MADRUGADA = 4 * 60;

export type Version = 'completa' | 'corta';

type Situacion = {
  readonly estado: 'pendiente' | 'en_curso' | 'cerrado';
  /** Minuto actual del día. */
  readonly ahora: number;
  /** Hasta qué hora sale completa (12:00 de fábrica, editable). */
  readonly limite: number;
  /** Sin áreas no hay nada que organizar. */
  readonly conAreas: boolean;
};

/** Qué Organiza tu día toca al abrir la app; `null` si ninguno (HU-HOY-01). */
export function versionDe({ estado, ahora, limite, conAreas }: Situacion): Version | null {
  if (!conAreas || estado !== 'pendiente' || ahora < FIN_DE_LA_MADRUGADA) return null;
  return ahora < limite ? 'completa' : 'corta';
}
