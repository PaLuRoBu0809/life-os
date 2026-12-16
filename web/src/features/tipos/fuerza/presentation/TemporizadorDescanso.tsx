import { Timer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/shared/ui/cn.ts';
import { formatearSegundos, segundosRestantes } from '../domain/descanso.ts';
import type { DescansoEnCurso } from '../domain/sesion.ts';

interface Props {
  readonly descanso: DescansoEnCurso;
  readonly alSaltar: () => void;
  /** Para pruebas. */
  readonly ahora?: () => number;
}

const MS_ENTRE_REPINTADOS = 500;

/** Descanso entre series (HU-60). El intervalo solo repinta; el tiempo sale de la marca de inicio (criterio 7). */
export function TemporizadorDescanso({ descanso, alSaltar, ahora = Date.now }: Props) {
  const [instante, setInstante] = useState(ahora);
  useEffect(() => {
    const repintar = () => setInstante(ahora());
    const intervalo = window.setInterval(repintar, MS_ENTRE_REPINTADOS);
    document.addEventListener('visibilitychange', repintar);
    return () => {
      window.clearInterval(intervalo);
      document.removeEventListener('visibilitychange', repintar);
    };
  }, [ahora]);

  const restantes = segundosRestantes(descanso.inicioMs, descanso.duracionSegundos, instante);
  return (
    <div
      role="timer"
      aria-label="Descanso"
      className={cn(
        'sticky top-2 z-20 flex items-center gap-3 rounded-2xl p-3 shadow-sm',
        restantes > 0 ? 'bg-verde text-white' : 'bg-accion text-white',
      )}
    >
      <Timer aria-hidden="true" className="size-6" />
      <div className="flex-1">
        <p className="text-[13px] opacity-90">{restantes > 0 ? 'Descanso' : 'Ya puedes seguir'}</p>
        <p className="font-titulo text-[28px] font-bold tabular-nums">{formatearSegundos(restantes)}</p>
      </div>
      <button type="button" onClick={alSaltar} className="min-h-11 rounded-xl bg-white/20 px-4 font-semibold">
        Listo
      </button>
    </div>
  );
}
