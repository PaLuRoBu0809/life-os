import { NotebookPen } from 'lucide-react';
import { useState } from 'react';
import { useNotasDe } from '../application/useNotas.ts';
import { tituloDeNota, type Enlace, type Nota } from '../domain/nota.ts';
import { EditorDeNota } from './EditorDeNota.tsx';
import { claseBotonSecundario } from './estilos.ts';

interface Props {
  readonly userId: string;
  readonly enlace: Enlace;
}

/** Notas de un elemento (check-in, libro, hábito…) y el botón "Nota" que crea una enlazada (HU-73). */
export function NotasEnlazadas({ userId, enlace }: Props) {
  const notas = useNotasDe(userId, enlace);
  const [editando, setEditando] = useState<Nota | 'nueva' | null>(null);

  return (
    <section aria-labelledby={`notas-${enlace.entidadId}`} className="space-y-2">
      <h2 id={`notas-${enlace.entidadId}`} className="font-semibold text-tinta">
        Notas
      </h2>
      {notas.data?.length === 0 && editando === null && <p className="text-[14px] text-tinta-suave">Sin notas todavía.</p>}
      <ul className="space-y-2">
        {notas.data?.map((nota) => (
          <li key={nota.id}>
            {editando !== 'nueva' && editando?.id === nota.id ? (
              <EditorDeNota userId={userId} nota={nota} enlace={enlace} alTerminar={() => setEditando(null)} alCancelar={() => setEditando(null)} />
            ) : (
              <button type="button" onClick={() => setEditando(nota)} className="block w-full rounded-2xl border border-borde bg-superficie p-3 text-left">
                <span className="block font-medium text-tinta">{tituloDeNota(nota)}</span>
                {nota.idea && nota.titulo && <span className="block text-[14px] text-tinta-suave">{nota.idea}</span>}
              </button>
            )}
          </li>
        ))}
      </ul>
      {editando === 'nueva' ? (
        <EditorDeNota userId={userId} nota={null} enlace={enlace} alTerminar={() => setEditando(null)} alCancelar={() => setEditando(null)} />
      ) : (
        <button type="button" onClick={() => setEditando('nueva')} className={`${claseBotonSecundario} flex items-center gap-2`}>
          <NotebookPen aria-hidden="true" className="size-5" />
          Nota
        </button>
      )}
    </section>
  );
}
