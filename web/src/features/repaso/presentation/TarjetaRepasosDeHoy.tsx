import { RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePreguntas } from '../application/useRepaso.ts';
import { repasosDeHoy } from '../domain/repaso.ts';

interface Props {
  readonly userId: string;
  readonly hoy: string;
  readonly enlace: string;
}

/** En Hoy: cuántos repasos tocan y cuántos están atrasados (HU-56, 27). Sin repasos, no ocupa espacio. */
export function TarjetaRepasosDeHoy({ userId, hoy, enlace }: Props) {
  const preguntas = usePreguntas(userId);
  const pendientes = preguntas.data ? repasosDeHoy(preguntas.data, hoy) : [];
  if (pendientes.length === 0) return null;
  const atrasados = pendientes.filter((pendiente) => pendiente.atrasado).length;
  return (
    <Link to={enlace} className="flex min-h-14 items-center gap-3 rounded-2xl border border-borde bg-superficie p-4">
      <RotateCcw aria-hidden="true" className="size-5 text-verde dark:text-bien" />
      <span className="flex-1">
        <span className="block font-semibold text-tinta">{pendientes.length === 1 ? '1 repaso hoy' : `${pendientes.length} repasos hoy`}</span>
        {atrasados > 0 && <span className="block text-[13px] text-accion">{atrasados === 1 ? '1 atrasado' : `${atrasados} atrasados`}</span>}
      </span>
    </Link>
  );
}
