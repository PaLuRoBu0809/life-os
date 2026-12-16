import { useState } from 'react';
import { cn } from '@/shared/ui/cn.ts';
import { claseBotonSecundario, claseCampo, claseEtiqueta } from '../../fuerza/presentation/estilos.ts';
import { useGuardarProblema, useProblemas } from '../application/useProyectos.ts';
import type { Problema } from '../infrastructure/proyectos.ts';

function FilaProblema({ userId, problema }: { readonly userId: string; readonly problema: Problema }) {
  const [causa, setCausa] = useState(problema.causa);
  const [accion, setAccion] = useState(problema.accion);
  const guardar = useGuardarProblema(userId);
  const claseTexto = cn(claseCampo, 'min-h-14 py-2');

  return (
    <li className="space-y-2 rounded-xl border border-borde p-3">
      <p className="font-medium text-tinta">{problema.descripcion}</p>
      <div className="space-y-1">
        <label htmlFor={`causa-${problema.id}`} className={claseEtiqueta}>
          Causa
        </label>
        <textarea id={`causa-${problema.id}`} value={causa} onChange={(evento) => setCausa(evento.target.value)} className={claseTexto} />
      </div>
      <div className="space-y-1">
        <label htmlFor={`accion-${problema.id}`} className={claseEtiqueta}>
          Acción
        </label>
        <textarea id={`accion-${problema.id}`} value={accion} onChange={(evento) => setAccion(evento.target.value)} className={claseTexto} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={guardar.isPending} onClick={() => guardar.mutate({ id: problema.id, cambios: { causa, accion, resuelto: false } })} className={claseBotonSecundario}>
          Guardar
        </button>
        <button type="button" disabled={guardar.isPending} onClick={() => guardar.mutate({ id: problema.id, cambios: { causa, accion, resuelto: true } })} className={claseBotonSecundario}>
          Resuelto
        </button>
      </div>
    </li>
  );
}

/** Lista de problemas del proyecto: indicadores en rojo con causa y acción (HU-64). */
export function SeccionProblemas({ userId, proyectoId }: { readonly userId: string; readonly proyectoId: string }) {
  const problemas = useProblemas(userId);
  const abiertos = problemas.data?.filter((problema) => problema.proyectoId === proyectoId && !problema.resuelto) ?? [];
  if (abiertos.length === 0) return null;
  return (
    <section aria-labelledby="titulo-problemas" className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
      <h2 id="titulo-problemas" className="font-semibold text-tinta">
        Problemas
      </h2>
      <ul className="space-y-2">
        {abiertos.map((problema) => (
          <FilaProblema key={problema.id} userId={userId} problema={problema} />
        ))}
      </ul>
    </section>
  );
}
