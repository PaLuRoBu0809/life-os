export type Perfil = {
  readonly nombre: string | null;
  readonly zonaHoraria: string | null;
};

export const LARGO_NOMBRE = 60;

export const FALLAS_DE_PERFIL = ['nombre_invalido', 'zona_invalida'] as const;
export type FallaDePerfil = (typeof FALLAS_DE_PERFIL)[number];

export const MENSAJE_DE_PERFIL: Readonly<Record<FallaDePerfil, string>> = {
  nombre_invalido: `Escribe un nombre de 1 a ${LARGO_NOMBRE} letras.`,
  zona_invalida: 'Esa zona horaria no existe.',
};

/** ¿Es una zona IANA, como America/Bogota? */
export function esZonaHoraria(zona: string): boolean {
  try {
    new Intl.DateTimeFormat('es', { timeZone: zona });
    return true;
  } catch {
    return false;
  }
}
