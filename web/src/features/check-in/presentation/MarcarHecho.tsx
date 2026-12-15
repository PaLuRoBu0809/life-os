import { Check, LoaderCircle } from 'lucide-react';
import { ESTADOS_DE_CHECK_IN } from '@/features/tipos';
import { cn } from '@/shared/ui/cn.ts';
import { useGuardarCheckIn } from '../application/useCheckIns.ts';
import { NOMBRE_DE_ESTADO, registroDeUnToque } from '../domain/checkIn.ts';
import type { CheckInGuardado } from '../infrastructure/checkIns.ts';

interface Props {
  readonly userId: string;
  readonly habitoId: string;
  readonly frase: string;
  readonly fecha: string;
  readonly checkIn: CheckInGuardado | null;
}

/** Marcar un hábito: 1 toque (RNF-01). Si ya tiene registro hoy, muestra su estado. */
export function MarcarHecho({ userId, habitoId, frase, fecha, checkIn }: Props) {
  const guardar = useGuardarCheckIn(userId);

  if (checkIn) {
    const hecho = checkIn.estado === ESTADOS_DE_CHECK_IN.HECHO;
    return (
      <span
        className={cn(
          'flex min-h-8 items-center gap-1 rounded-full px-3 text-[13px] font-semibold',
          hecho ? 'bg-menta text-verde dark:text-bien' : 'bg-fondo text-tinta-suave',
        )}
      >
        {hecho && <Check aria-hidden="true" className="size-4" />}
        {NOMBRE_DE_ESTADO[checkIn.estado]}
      </span>
    );
  }

  return (
    <button
      type="button"
      aria-label={`Marcar hecho: ${frase}`}
      disabled={guardar.isPending}
      onClick={() => guardar.mutate({ id: null, habitoId, fecha, registro: registroDeUnToque() })}
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-full border-2',
        guardar.isError ? 'border-accion text-accion' : 'border-verde text-verde dark:border-bien dark:text-bien',
      )}
    >
      {guardar.isPending ? (
        <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
      ) : (
        <Check aria-hidden="true" className="size-5 opacity-30" />
      )}
      {guardar.isError && <span className="sr-only">No se guardó, toca para reintentar</span>}
    </button>
  );
}
