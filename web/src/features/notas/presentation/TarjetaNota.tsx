import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ESTADOS_DE_ENLACE, NOMBRE_DE_ENTIDAD, estadoDeEnlace, tituloDeNota, type Nota } from '../domain/nota.ts';
import { fragmentoConCoincidencia } from '../domain/resaltado.ts';
import type { DescribirEnlace } from './estilos.ts';
import { TextoResaltado } from './TextoResaltado.tsx';

interface Props {
  readonly nota: Nota;
  readonly consulta: string;
  readonly describirEnlace: DescribirEnlace;
  readonly alAbrir: () => void;
  /** Acciones extra que pone la app (p. ej. "Crear preguntas", HU-75). */
  readonly acciones?: ReactNode;
}

function EnlaceDeNota({ nota, describirEnlace }: Pick<Props, 'nota' | 'describirEnlace'>) {
  const estado = estadoDeEnlace(nota);
  if (estado === ESTADOS_DE_ENLACE.SUELTA || nota.entidad === null) return null;
  if (estado === ESTADOS_DE_ENLACE.SIN_ENLACE || nota.entidadId === null) return <p className="text-[13px] text-tinta-suave">Sin enlace</p>;
  const descripcion = describirEnlace({ entidad: nota.entidad, entidadId: nota.entidadId });
  const texto = `${NOMBRE_DE_ENTIDAD[nota.entidad]}${descripcion ? `: ${descripcion.texto}` : ''}`;
  return descripcion?.camino ? (
    <Link to={descripcion.camino} className="inline-flex min-h-11 items-center text-[13px] font-medium text-verde dark:text-bien">
      {texto}
    </Link>
  ) : (
    <p className="text-[13px] text-tinta-suave">{texto}</p>
  );
}

/** Una nota en la lista o en los resultados, con la coincidencia resaltada (HU-74). */
export function TarjetaNota({ nota, consulta, describirEnlace, alAbrir, acciones }: Props) {
  const texto = [nota.idea, nota.cuerpo].filter((parte) => parte !== '').join(' · ');
  return (
    <article className="space-y-1 rounded-2xl border border-borde bg-superficie p-4">
      <button type="button" onClick={alAbrir} className="block w-full space-y-1 text-left">
        <span className="block font-semibold text-tinta">
          <TextoResaltado texto={tituloDeNota(nota)} consulta={consulta} />
        </span>
        {texto && (
          <span className="block text-[14px] text-tinta-suave">
            <TextoResaltado texto={fragmentoConCoincidencia(texto, consulta)} consulta={consulta} />
          </span>
        )}
      </button>
      {nota.explicaloSimple && (
        <p className="rounded-xl bg-alerta-fondo px-3 py-2 text-[14px] text-tinta">
          <span className="font-semibold">Explícalo simple: </span>
          {nota.explicaloSimple}
        </p>
      )}
      {nota.etiquetas.length > 0 && <p className="text-[13px] text-tinta-suave">{nota.etiquetas.map((etiqueta) => `#${etiqueta}`).join(' ')}</p>}
      <EnlaceDeNota nota={nota} describirEnlace={describirEnlace} />
      {acciones}
    </article>
  );
}
