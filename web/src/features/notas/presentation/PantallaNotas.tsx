import { Plus, Search } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useBuscarNotas, useNotas } from '../application/useNotas.ts';
import type { Nota } from '../domain/nota.ts';
import { EditorDeNota } from './EditorDeNota.tsx';
import { claseBotonSecundario, claseCampo, type DescribirEnlace } from './estilos.ts';
import { TarjetaNota } from './TarjetaNota.tsx';

interface Props {
  readonly userId: string;
  readonly describirEnlace: DescribirEnlace;
  /** Acciones que la app agrega a cada nota (p. ej. "Crear preguntas", HU-75). */
  readonly accionesDeNota?: (nota: Nota) => ReactNode;
}

/** Notas: búsqueda global (HU-74), notas sueltas y edición (HU-73). */
export function PantallaNotas({ userId, describirEnlace, accionesDeNota }: Props) {
  const [consulta, setConsulta] = useState('');
  const [editando, setEditando] = useState<Nota | 'nueva' | null>(null);
  const notas = useNotas(userId);
  const busqueda = useBuscarNotas(userId, consulta);
  const buscando = consulta.trim().length >= 2;
  const lista = buscando ? busqueda.data : notas.data;
  const error = buscando ? busqueda.isError : notas.isError;

  if (editando) {
    return (
      <section aria-labelledby="titulo-editor-nota" className="space-y-4">
        <h1 id="titulo-editor-nota" className="font-titulo text-[24px] font-bold text-tinta">
          {editando === 'nueva' ? 'Nueva nota' : 'Editar nota'}
        </h1>
        <EditorDeNota userId={userId} nota={editando === 'nueva' ? null : editando} enlace={null} alTerminar={() => setEditando(null)} alCancelar={() => setEditando(null)} />
      </section>
    );
  }

  return (
    <section aria-labelledby="titulo-notas" className="space-y-4">
      <h1 id="titulo-notas" className="font-titulo text-[28px] font-bold text-tinta">
        Notas
      </h1>
      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute top-3 left-3 size-5 text-tinta-suave" />
        <label htmlFor="buscar-notas" className="sr-only">
          Buscar en tus notas
        </label>
        <input
          id="buscar-notas"
          type="search"
          placeholder="Buscar en tus notas"
          value={consulta}
          onChange={(evento) => setConsulta(evento.target.value)}
          className={`${claseCampo} pl-10`}
        />
      </div>
      <button type="button" onClick={() => setEditando('nueva')} className={`${claseBotonSecundario} flex w-full items-center justify-center gap-2`}>
        <Plus aria-hidden="true" className="size-5" />
        Nueva nota
      </button>
      {error && (
        <p role="alert" className="text-accion">
          No pudimos cargar tus notas. Revisa tu conexión.
        </p>
      )}
      {lista === undefined && !error && <p className="text-tinta-suave">Cargando…</p>}
      {lista?.length === 0 && <p className="text-tinta-suave">{buscando ? 'No encontramos notas con eso.' : 'Aún no tienes notas. Escribe la primera idea que no quieres perder.'}</p>}
      <ul aria-label={buscando ? 'Resultados' : 'Tus notas'} className="space-y-2">
        {lista?.map((nota) => (
          <li key={nota.id}>
            <TarjetaNota nota={nota} consulta={buscando ? consulta : ''} describirEnlace={describirEnlace} alAbrir={() => setEditando(nota)} acciones={accionesDeNota?.(nota)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
