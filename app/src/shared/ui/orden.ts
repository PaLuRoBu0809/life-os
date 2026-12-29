/** A qué posición llega una fila arrastrada `dy` dp: cambia al pasar la mitad de la vecina. */
export function destinoDe(alturas: readonly number[], desde: number, dy: number): number {
  'worklet';
  const paso = dy > 0 ? 1 : -1;
  let falta = Math.abs(dy);
  let destino = desde;
  while (destino + paso >= 0 && destino + paso < alturas.length) {
    const alto = alturas[destino + paso] ?? 0;
    if (falta < alto / 2) break;
    falta -= alto;
    destino += paso;
  }
  return destino;
}

/** La lista con el elemento de `desde` puesto en `hasta`. */
export function moverEnLista<T>(lista: readonly T[], desde: number, hasta: number): readonly T[] {
  const movido = lista[desde];
  if (movido === undefined || desde === hasta) return lista;
  const sin = lista.filter((_, i) => i !== desde);
  return [...sin.slice(0, hasta), movido, ...sin.slice(hasta)];
}
