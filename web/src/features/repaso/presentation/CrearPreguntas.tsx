import { Plus } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/shared/ui/cn.ts';
import { useCrearPreguntas } from '../application/useRepaso.ts';
import { esquemaNuevasPreguntas, MAXIMO_DE_PREGUNTAS } from '../domain/repaso.ts';
import { claseBotonPrincipal, claseBotonSecundario, claseCampo, claseEtiqueta } from './estilos.ts';

export interface HabilidadParaPregunta {
  readonly id: string;
  readonly nombre: string;
}

interface Props {
  readonly userId: string;
  readonly notaId: string;
  /** Habilidad de la nota, si está enlazada a una (HU-75). */
  readonly habilidadInicial: string | null;
  readonly habilidades: readonly HabilidadParaPregunta[];
}

interface Borrador {
  readonly enunciado: string;
  readonly respuesta: string;
}

const VACIA: Borrador = { enunciado: '', respuesta: '' };

/** "Crear preguntas" desde una nota: de 1 a 3 con su respuesta, que entran al repaso FSRS (HU-75). */
export function CrearPreguntas({ userId, notaId, habilidadInicial, habilidades }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [borradores, setBorradores] = useState<readonly Borrador[]>([VACIA]);
  const [habilidadId, setHabilidadId] = useState(habilidadInicial ?? '');
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const crear = useCrearPreguntas(userId);

  const cambiar = (indice: number, cambios: Partial<Borrador>) => setBorradores((actuales) => actuales.map((actual, posicion) => (posicion === indice ? { ...actual, ...cambios } : actual)));

  const enviar = () => {
    const resultado = esquemaNuevasPreguntas.safeParse(borradores);
    if (!resultado.success) {
      setError(resultado.error.issues[0]?.message ?? 'Revisa las preguntas');
      return;
    }
    setError(null);
    crear.mutate(
      { preguntas: resultado.data, enlace: { notaId, habilidadId: habilidadId === '' ? null : habilidadId } },
      {
        onSuccess: () => {
          setAviso(resultado.data.length === 1 ? 'Listo: la pregunta entra a tus repasos.' : `Listo: ${resultado.data.length} preguntas entran a tus repasos.`);
          setBorradores([VACIA]);
          setAbierto(false);
        },
        onError: () => setError('No pudimos guardar las preguntas. Inténtalo de nuevo.'),
      },
    );
  };

  if (!abierto) {
    return (
      <div className="space-y-1">
        {aviso && <output className="block text-[13px] text-tinta-suave">{aviso}</output>}
        <button type="button" onClick={() => { setAviso(null); setAbierto(true); }} className="min-h-11 text-[14px] font-medium text-verde dark:text-bien">
          Crear preguntas
        </button>
      </div>
    );
  }

  return (
    <fieldset className="space-y-3 rounded-xl border border-borde p-3">
      <legend className="px-1 text-[14px] font-semibold text-tinta">Preguntas para repasar</legend>
      {borradores.map((borrador, indice) => (
        <div key={indice} className="space-y-2">
          <div className="space-y-1">
            <label htmlFor={`${notaId}-pregunta-${indice}`} className={claseEtiqueta}>
              Pregunta {indice + 1}
            </label>
            <input id={`${notaId}-pregunta-${indice}`} value={borrador.enunciado} onChange={(evento) => cambiar(indice, { enunciado: evento.target.value })} className={claseCampo} />
          </div>
          <div className="space-y-1">
            <label htmlFor={`${notaId}-respuesta-${indice}`} className={claseEtiqueta}>
              Respuesta {indice + 1}
            </label>
            <textarea id={`${notaId}-respuesta-${indice}`} value={borrador.respuesta} onChange={(evento) => cambiar(indice, { respuesta: evento.target.value })} className={cn(claseCampo, 'min-h-16 py-2')} />
          </div>
        </div>
      ))}
      {borradores.length < MAXIMO_DE_PREGUNTAS && (
        <button type="button" onClick={() => setBorradores((actuales) => [...actuales, VACIA])} className="flex min-h-11 items-center gap-2 text-[14px] font-medium text-verde dark:text-bien">
          <Plus aria-hidden="true" className="size-4" />
          Agregar otra pregunta
        </button>
      )}
      {habilidades.length > 0 && (
        <div className="space-y-1">
          <label htmlFor={`${notaId}-habilidad`} className={claseEtiqueta}>
            Habilidad (para su retención)
          </label>
          <select id={`${notaId}-habilidad`} value={habilidadId} onChange={(evento) => setHabilidadId(evento.target.value)} className={claseCampo}>
            <option value="">Ninguna</option>
            {habilidades.map((habilidad) => (
              <option key={habilidad.id} value={habilidad.id}>
                {habilidad.nombre}
              </option>
            ))}
          </select>
        </div>
      )}
      {error && (
        <p role="alert" className="text-[13px] text-accion">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={enviar} disabled={crear.isPending} className={claseBotonPrincipal}>
          Guardar preguntas
        </button>
        <button type="button" onClick={() => setAbierto(false)} className={claseBotonSecundario}>
          Cancelar
        </button>
      </div>
    </fieldset>
  );
}
