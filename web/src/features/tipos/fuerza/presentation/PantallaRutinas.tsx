import { Dumbbell, Plus } from 'lucide-react';
import { useState } from 'react';
import { useEjercicios, useRutinas } from '../application/useFuerza.ts';
import type { Rutina } from '../domain/ejercicio.ts';
import { EditorDeRutina } from './EditorDeRutina.tsx';

interface Props {
  readonly userId: string;
}

/** Rutinas del gimnasio (HU-19). */
export function PantallaRutinas({ userId }: Props) {
  const rutinas = useRutinas(userId);
  const ejercicios = useEjercicios(userId);
  const [editando, setEditando] = useState<Rutina | 'nueva' | null>(null);
  const nombreDe = new Map((ejercicios.data ?? []).map((ejercicio) => [ejercicio.id, ejercicio.nombre] as const));

  if (editando) {
    return (
      <EditorDeRutina
        userId={userId}
        rutina={editando === 'nueva' ? null : editando}
        alTerminar={() => setEditando(null)}
        alCancelar={() => setEditando(null)}
      />
    );
  }

  return (
    <section aria-labelledby="titulo-rutinas" className="space-y-4">
      <h1 id="titulo-rutinas" className="font-titulo text-[28px] font-bold text-tinta">
        Rutinas
      </h1>
      {rutinas.isPending && <p className="text-tinta-suave">Cargando…</p>}
      {rutinas.isError && (
        <p role="alert" className="text-accion">
          No pudimos cargar tus rutinas. Revisa tu conexión.
        </p>
      )}
      {rutinas.data?.length === 0 && <p className="text-tinta-suave">Aún no tienes rutinas. Crea la primera: por ejemplo, Pierna.</p>}
      <ul className="space-y-2">
        {rutinas.data?.map((rutina) => (
          <li key={rutina.id}>
            <button
              type="button"
              onClick={() => setEditando(rutina)}
              className="flex w-full items-start gap-3 rounded-2xl border border-borde bg-superficie p-4 text-left"
            >
              <Dumbbell aria-hidden="true" className="mt-0.5 size-5 text-verde" />
              <span>
                <span className="block font-semibold text-tinta">{rutina.nombre}</span>
                <span className="block text-[14px] text-tinta-suave">{rutina.ejercicios.map((id) => nombreDe.get(id) ?? '…').join(' · ')}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setEditando('nueva')}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-borde font-semibold text-verde dark:text-bien"
      >
        <Plus aria-hidden="true" className="size-5" />
        Nueva rutina
      </button>
    </section>
  );
}
