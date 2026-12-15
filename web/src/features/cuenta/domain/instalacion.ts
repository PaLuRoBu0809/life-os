/** Lo que el navegador dice de sí mismo; se lee en presentación y se pasa aquí para mantener el dominio puro. */
export interface EntornoDelNavegador {
  readonly agenteDeUsuario: string;
  /** `navigator.maxTouchPoints`: distingue un iPad con iPadOS (se presenta como Mac) de un Mac real. */
  readonly puntosTactiles: number;
  /** `display-mode: standalone` o `navigator.standalone` (la PWA ya está instalada). */
  readonly instalada: boolean;
}

const PATRON_IOS = /iPhone|iPad|iPod/;
const PATRON_MAC = /Macintosh/;
// Chrome, Firefox, Edge y otros en iOS no pueden instalar PWA; solo Safari muestra "Agregar a inicio".
const PATRON_OTRO_NAVEGADOR_IOS = /CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser|DuckDuckGo/;

const esDispositivoApple = ({ agenteDeUsuario, puntosTactiles }: EntornoDelNavegador): boolean =>
  PATRON_IOS.test(agenteDeUsuario) || (PATRON_MAC.test(agenteDeUsuario) && puntosTactiles > 1);

/** HU-02, criterio 6 de la spec 001: Safari de iPhone/iPad sin instalar muestra la guía "Compartir → Agregar a inicio". */
export function debeMostrarGuiaIos(entorno: EntornoDelNavegador): boolean {
  if (entorno.instalada) return false;
  if (!esDispositivoApple(entorno)) return false;
  return !PATRON_OTRO_NAVEGADOR_IOS.test(entorno.agenteDeUsuario);
}
