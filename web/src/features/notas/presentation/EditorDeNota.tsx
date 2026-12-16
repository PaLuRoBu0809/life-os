import { useState } from 'react';
import { cn } from '@/shared/ui/cn.ts';
import { useBorrarNota, useGuardarNota } from '../application/useNotas.ts';
import { esquemaNota, leerEtiquetas, type Enlace, type Nota } from '../domain/nota.ts';
import { claseBotonPrincipal, claseBotonSecundario, claseCampo, claseEtiqueta } from './estilos.ts';

interface Props {
  readonly userId: string;
  /** null: nota nueva. */
  readonly nota: Nota | null;
  /** Con qué se enlaza la nota nueva; null: nota suelta (HU-73). */
  readonly enlace: Enlace | null;
  readonly alTerminar: (nota: Nota | null) => void;
  readonly alCancelar: () => void;
}

/** Escribir o editar una nota: título, idea, cuerpo, resumen y etiquetas (HU-73). */
export function EditorDeNota({ userId, nota, enlace, alTerminar, alCancelar }: Props) {
  const [titulo, setTitulo] = useState(nota?.titulo ?? '');
  const [idea, setIdea] = useState(nota?.idea ?? '');
  const [cuerpo, setCuerpo] = useState(nota?.cuerpo ?? '');
  const [resumen, setResumen] = useState(nota?.resumen ?? '');
  const [explicaloSimple, setExplicaloSimple] = useState(nota?.explicaloSimple ?? '');
  const [etiquetas, setEtiquetas] = useState(nota?.etiquetas.join(', ') ?? '');
  const [error, setError] = useState<string | null>(null);
  const guardar = useGuardarNota(userId);
  const borrar = useBorrarNota(userId);
  const prefijo = nota?.id ?? 'nueva';

  const enviar = () => {
    const resultado = esquemaNota.safeParse({ titulo, idea, cuerpo, resumen, explicaloSimple, etiquetas: leerEtiquetas(etiquetas) });
    if (!resultado.success) {
      setError(resultado.error.issues[0]?.message ?? 'Revisa la nota');
      return;
    }
    setError(null);
    guardar.mutate(
      { id: nota?.id ?? null, nota: resultado.data, enlace },
      { onSuccess: alTerminar, onError: () => setError('No pudimos guardar la nota. Revisa tu conexión e inténtalo otra vez.') },
    );
  };

  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">{nota ? 'Editar nota' : 'Nueva nota'}</legend>
      <div className="space-y-1">
        <label htmlFor={`${prefijo}-titulo`} className={claseEtiqueta}>
          Título (si lo dejas vacío, usamos la primera línea de la idea)
        </label>
        <input id={`${prefijo}-titulo`} value={titulo} onChange={(evento) => setTitulo(evento.target.value)} className={claseCampo} />
      </div>
      <div className="space-y-1">
        <label htmlFor={`${prefijo}-idea`} className={claseEtiqueta}>
          Idea
        </label>
        <textarea id={`${prefijo}-idea`} value={idea} onChange={(evento) => setIdea(evento.target.value)} className={cn(claseCampo, 'min-h-16 py-2')} />
      </div>
      <div className="space-y-1">
        <label htmlFor={`${prefijo}-cuerpo`} className={claseEtiqueta}>
          Cuerpo (opcional)
        </label>
        <textarea id={`${prefijo}-cuerpo`} value={cuerpo} onChange={(evento) => setCuerpo(evento.target.value)} className={cn(claseCampo, 'min-h-28 py-2')} />
      </div>
      <div className="space-y-1">
        <label htmlFor={`${prefijo}-resumen`} className={claseEtiqueta}>
          Resumen (opcional)
        </label>
        <textarea id={`${prefijo}-resumen`} value={resumen} onChange={(evento) => setResumen(evento.target.value)} className={cn(claseCampo, 'min-h-16 py-2')} />
      </div>
      <div className="space-y-1">
        <label htmlFor={`${prefijo}-explicalo`} className={claseEtiqueta}>
          Explícalo simple (como a alguien que empieza)
        </label>
        <textarea id={`${prefijo}-explicalo`} value={explicaloSimple} onChange={(evento) => setExplicaloSimple(evento.target.value)} className={cn(claseCampo, 'min-h-16 py-2')} />
      </div>
      <div className="space-y-1">
        <label htmlFor={`${prefijo}-etiquetas`} className={claseEtiqueta}>
          Etiquetas (separadas por comas)
        </label>
        <input id={`${prefijo}-etiquetas`} value={etiquetas} onChange={(evento) => setEtiquetas(evento.target.value)} className={claseCampo} />
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-accion">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={enviar} disabled={guardar.isPending} className={claseBotonPrincipal}>
          {guardar.isPending ? 'Guardando…' : 'Guardar nota'}
        </button>
        <button type="button" onClick={alCancelar} className={claseBotonSecundario}>
          Cancelar
        </button>
      </div>
      {nota && (
        <button
          type="button"
          disabled={borrar.isPending}
          onClick={() => borrar.mutate(nota.id, { onSuccess: () => alTerminar(null) })}
          className="min-h-11 font-medium text-accion"
        >
          Borrar nota
        </button>
      )}
    </fieldset>
  );
}
