import { BookOpen, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { claseBotonSecundario } from '../../fuerza/presentation/estilos.ts';
import { useLibros } from '../application/useLectura.ts';
import { paginaActual, porcentajeLeido } from '../domain/calculos.ts';
import type { Libro } from '../domain/libro.ts';
import { FormularioLibro } from './FormularioLibro.tsx';

interface Props {
  readonly userId: string;
  readonly caminoDelLibro: (libroId: string) => string;
}

function TarjetaLibro({ libro, camino }: { readonly libro: Libro; readonly camino: string }) {
  const actual = paginaActual(libro.sesiones);
  const porcentaje = porcentajeLeido(actual, libro.paginasTotal);
  return (
    <Link to={camino} className="block space-y-2 rounded-2xl border border-borde bg-superficie p-4">
      <span className="flex items-start gap-3">
        <BookOpen aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-verde dark:text-bien" />
        <span className="flex-1">
          <span className="block font-semibold text-tinta">{libro.titulo}</span>
          {libro.autor && <span className="block text-[14px] text-tinta-suave">{libro.autor}</span>}
        </span>
        <span className="font-semibold text-tinta">{porcentaje} %</span>
      </span>
      <span aria-hidden="true" className="block h-2 overflow-hidden rounded-full bg-fondo">
        <span className="block h-full rounded-full bg-verde" style={{ width: `${porcentaje}%` }} />
      </span>
      <span className="block text-[13px] text-tinta-suave">
        Página {actual} de {libro.paginasTotal}
      </span>
    </Link>
  );
}

/** Biblioteca: libros que estás leyendo y terminados, con su % leído (HU-30). */
export function PantallaBiblioteca({ userId, caminoDelLibro }: Props) {
  const libros = useLibros(userId);
  const [agregando, setAgregando] = useState(false);
  const leyendo = libros.data?.filter((libro) => libro.terminadoEn === null) ?? [];
  const terminados = libros.data?.filter((libro) => libro.terminadoEn !== null) ?? [];

  return (
    <section aria-labelledby="titulo-biblioteca" className="space-y-4">
      <h1 id="titulo-biblioteca" className="font-titulo text-[28px] font-bold text-tinta">
        Biblioteca
      </h1>
      {libros.isPending && <p className="text-tinta-suave">Cargando…</p>}
      {libros.isError && (
        <p role="alert" className="text-accion">
          No pudimos cargar tus libros. Revisa tu conexión.
        </p>
      )}
      {libros.data?.length === 0 && !agregando && <p className="text-tinta-suave">Aún no tienes libros. Agrega el que estás leyendo.</p>}

      {agregando ? (
        <div className="rounded-2xl border border-borde bg-superficie p-4">
          <FormularioLibro userId={userId} alCrear={() => setAgregando(false)} alCancelar={() => setAgregando(false)} />
        </div>
      ) : (
        <button type="button" onClick={() => setAgregando(true)} className={`${claseBotonSecundario} flex w-full items-center justify-center gap-2`}>
          <Plus aria-hidden="true" className="size-5" />
          Agregar libro
        </button>
      )}

      {leyendo.length > 0 && (
        <section aria-labelledby="titulo-leyendo" className="space-y-2">
          <h2 id="titulo-leyendo" className="font-semibold text-tinta">
            Leyendo
          </h2>
          <ul className="space-y-2">
            {leyendo.map((libro) => (
              <li key={libro.id}>
                <TarjetaLibro libro={libro} camino={caminoDelLibro(libro.id)} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {terminados.length > 0 && (
        <section aria-labelledby="titulo-terminados" className="space-y-2">
          <h2 id="titulo-terminados" className="font-semibold text-tinta">
            Terminados
          </h2>
          <ul className="space-y-2">
            {terminados.map((libro) => (
              <li key={libro.id}>
                <TarjetaLibro libro={libro} camino={caminoDelLibro(libro.id)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
