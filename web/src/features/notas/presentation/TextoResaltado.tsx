import { resaltar } from '../domain/resaltado.ts';

/** Texto con las coincidencias de la búsqueda en <mark> (HU-74). */
export function TextoResaltado({ texto, consulta }: { readonly texto: string; readonly consulta: string }) {
  return (
    <>
      {resaltar(texto, consulta).map((tramo, indice) =>
        tramo.resaltado ? (
          // oxlint-disable-next-line react/no-array-index-key
          <mark key={indice} className="rounded bg-menta px-0.5 text-tinta">
            {tramo.texto}
          </mark>
        ) : (
          // oxlint-disable-next-line react/no-array-index-key
          <span key={indice}>{tramo.texto}</span>
        ),
      )}
    </>
  );
}
