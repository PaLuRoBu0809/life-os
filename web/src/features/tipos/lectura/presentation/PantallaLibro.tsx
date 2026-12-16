import { ArrowLeft } from 'lucide-react';
import { NotasEnlazadas } from '@/features/notas';
import { claseBotonSecundario } from '../../fuerza/presentation/estilos.ts';
import { useLibros, useMarcarTerminado } from '../application/useLectura.ts';
import { ideasPorCapitulo, paginaActual, porcentajeLeido } from '../domain/calculos.ts';

interface Props {
  readonly userId: string;
  readonly libroId: string;
  readonly hoy: string;
  readonly alVolver: () => void;
}

/** Un libro: avance e ideas clave por capítulo en orden (HU-30, 69). */
export function PantallaLibro({ userId, libroId, hoy, alVolver }: Props) {
  const libros = useLibros(userId);
  const marcar = useMarcarTerminado(userId);
  const libro = libros.data?.find((actual) => actual.id === libroId);

  if (libros.isPending) return <p className="text-tinta-suave">Cargando…</p>;
  if (!libro) {
    return (
      <p role="alert" className="text-accion">
        No encontramos ese libro. Vuelve a la biblioteca.
      </p>
    );
  }

  const actual = paginaActual(libro.sesiones);
  const ideas = ideasPorCapitulo(libro);
  const minutos = libro.sesiones.reduce((total, sesion) => total + sesion.minutos, 0);

  return (
    <section aria-labelledby="titulo-libro" className="space-y-5">
      <header className="space-y-2">
        <button type="button" onClick={alVolver} className="-ml-2 flex min-h-11 items-center gap-1 px-2 text-tinta-suave">
          <ArrowLeft aria-hidden="true" className="size-5" />
          Biblioteca
        </button>
        <h1 id="titulo-libro" className="font-titulo text-[24px] font-bold text-tinta">
          {libro.titulo}
        </h1>
        {libro.autor && <p className="text-tinta-suave">{libro.autor}</p>}
      </header>

      <dl className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl border border-borde bg-superficie p-3">
          <dt className="text-[13px] text-tinta-suave">Leído</dt>
          <dd className="text-[20px] font-bold text-tinta">{porcentajeLeido(actual, libro.paginasTotal)} %</dd>
        </div>
        <div className="rounded-2xl border border-borde bg-superficie p-3">
          <dt className="text-[13px] text-tinta-suave">Página</dt>
          <dd className="text-[20px] font-bold text-tinta">
            {actual}/{libro.paginasTotal}
          </dd>
        </div>
        <div className="rounded-2xl border border-borde bg-superficie p-3">
          <dt className="text-[13px] text-tinta-suave">Sesiones</dt>
          <dd className="text-[20px] font-bold text-tinta">{libro.sesiones.length}</dd>
          <dd className="text-[12px] text-tinta-suave">{minutos} min</dd>
        </div>
      </dl>

      <section aria-labelledby="titulo-ideas" className="space-y-2">
        <h2 id="titulo-ideas" className="font-semibold text-tinta">
          Ideas clave
        </h2>
        {ideas.length === 0 && <p className="text-tinta-suave">Aún no hay ideas. Al registrar una sesión, resume en 2 frases sin mirar.</p>}
        <ol className="space-y-2">
          {ideas.map((sesion) => (
            <li key={sesion.checkInId} className="space-y-1 rounded-2xl border border-borde bg-superficie p-4">
              <p className="text-[13px] text-tinta-suave">
                {sesion.capitulo ?? 'Sin capítulo'} · {sesion.fecha}
              </p>
              <p className="text-tinta">{sesion.ideaClave}</p>
              {sesion.comoLoAplico && (
                <p className="text-[14px] text-tinta-suave">
                  <span className="font-medium">Cómo lo aplico:</span> {sesion.comoLoAplico}
                </p>
              )}
              {sesion.citas.map((cita) => (
                <blockquote key={cita} className="border-l-2 border-verde pl-3 text-[14px] italic text-tinta-suave">
                  {cita}
                </blockquote>
              ))}
            </li>
          ))}
        </ol>
      </section>

      <NotasEnlazadas userId={userId} enlace={{ entidad: 'LIBRO', entidadId: libro.id }} />

      <button
        type="button"
        disabled={marcar.isPending}
        onClick={() => marcar.mutate({ libroId: libro.id, fecha: libro.terminadoEn === null ? hoy : null })}
        className={`${claseBotonSecundario} w-full`}
      >
        {libro.terminadoEn === null ? 'Marcar como terminado' : 'Volver a "Leyendo"'}
      </button>
      {marcar.isError && <p className="text-[13px] text-accion">No pudimos guardar el cambio. Inténtalo otra vez.</p>}
    </section>
  );
}
