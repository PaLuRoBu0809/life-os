import { cn } from '@/shared/ui/cn.ts';
import type { EstadoDelDia } from '../domain/constancia.ts';

const CLASE_DEL_DIA = (dia: EstadoDelDia): string => {
  if (dia === 'HECHO') return 'bg-verde dark:bg-bien';
  if (dia === 'PARCIAL') return 'bg-verde/50 dark:bg-bien/50';
  if (dia === 'NO_HECHO' || dia === null) return 'bg-accion/70';
  return 'bg-borde';
};

const NOMBRE_DEL_DIA = (dia: EstadoDelDia): string => {
  if (dia === 'HECHO') return 'hecho';
  if (dia === 'PARCIAL') return 'parcial';
  if (dia === 'NO_HECHO') return 'no lo hice';
  if (dia === null) return 'sin registro';
  return 'no tocaba';
};

/** Los últimos días como puntos de color (HU-39). Sin contador que vuelve a cero. */
export function DiasDeConstancia({ dias }: { readonly dias: readonly EstadoDelDia[] }) {
  return (
    <ol aria-label="Últimos 28 días" className="grid grid-cols-14 gap-1">
      {dias.map((dia, indice) => (
        <li key={indice} title={NOMBRE_DEL_DIA(dia)} className={cn('aspect-square rounded-sm', CLASE_DEL_DIA(dia))}>
          <span className="sr-only">{NOMBRE_DEL_DIA(dia)}</span>
        </li>
      ))}
    </ol>
  );
}
