// Resaltado de la búsqueda (HU-74; vectores-notas.json). Puro. Imita a la base: sin tildes ni mayúsculas y
// por raíz, porque `buscar_notas` usa el diccionario `spanish` ("usuarios" encuentra "usuario").

export interface Tramo {
  readonly texto: string;
  readonly resaltado: boolean;
}

const LARGO_MINIMO_DE_RAIZ = 3;

/** Minúsculas y sin tildes, letra por letra (mismo largo que el original, para cortar en las mismas posiciones). */
const normalizar = (texto: string): string =>
  [...texto].map((letra) => letra.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase() || letra).join('');

/** Raíz aproximada de un término: quita terminaciones de plural y género comunes. */
function raiz(termino: string): string {
  const sinPlural = termino.replace(/(es|s)$/u, '');
  const sinGenero = sinPlural.length > 4 ? sinPlural.replace(/[aeo]$/u, '') : sinPlural;
  return sinGenero.length >= LARGO_MINIMO_DE_RAIZ ? sinGenero : termino;
}

/** Raíces de la consulta (palabras de al menos 2 letras, sin operadores de búsqueda). */
export function raicesDeConsulta(consulta: string): readonly string[] {
  return [...new Set(normalizar(consulta).replace(/["-]/gu, ' ').split(/[^\p{L}\p{N}]+/u).filter((termino) => termino.length >= 2 && termino !== 'or').map(raiz))];
}

/** Parte el texto en tramos; resalta cada palabra que empieza por una raíz de la consulta. */
export function resaltar(texto: string, consulta: string): readonly Tramo[] {
  const raices = raicesDeConsulta(consulta);
  if (raices.length === 0 || texto === '') return texto === '' ? [] : [{ texto, resaltado: false }];
  const normal = normalizar(texto);
  const tramos: Tramo[] = [];
  const agregar = (parte: string, resaltado: boolean) => {
    if (parte === '') return;
    const ultimo = tramos.at(-1);
    if (ultimo && ultimo.resaltado === resaltado) tramos[tramos.length - 1] = { texto: ultimo.texto + parte, resaltado };
    else tramos.push({ texto: parte, resaltado });
  };
  let desde = 0;
  for (const palabra of normal.matchAll(/[\p{L}\p{N}]+/gu)) {
    const inicio = palabra.index;
    const fin = inicio + palabra[0].length;
    agregar(texto.slice(desde, inicio), false);
    agregar(texto.slice(inicio, fin), raices.some((actual) => palabra[0].startsWith(actual)));
    desde = fin;
  }
  agregar(texto.slice(desde), false);
  return tramos;
}

/** Fragmento corto alrededor de la primera coincidencia, para la lista de resultados. */
export function fragmentoConCoincidencia(texto: string, consulta: string, contexto = 60): string {
  const tramos = resaltar(texto, consulta);
  let posicion = 0;
  for (const tramo of tramos) {
    if (tramo.resaltado) break;
    posicion += tramo.texto.length;
  }
  if (posicion >= texto.length) return texto.length > contexto * 2 ? `${texto.slice(0, contexto * 2)}…` : texto;
  const inicio = Math.max(0, posicion - contexto);
  const fin = Math.min(texto.length, posicion + contexto);
  return `${inicio > 0 ? '…' : ''}${texto.slice(inicio, fin)}${fin < texto.length ? '…' : ''}`;
}
