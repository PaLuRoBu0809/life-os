// Piezas de interfaz compartidas por las pantallas de Fuerza.
import type { ReactNode } from 'react';
import { cn } from '@/shared/ui/cn.ts';
import { claseEtiqueta } from './estilos.ts';

export function Escala({
  nombre,
  valor,
  maximo,
  alCambiar,
}: {
  readonly nombre: string;
  readonly valor: number | null;
  readonly maximo: number;
  readonly alCambiar: (valor: number | null) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className={claseEtiqueta}>{nombre}</legend>
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: maximo }, (_, indice) => indice + 1).map((numero) => (
          <button
            key={numero}
            type="button"
            aria-pressed={valor === numero}
            aria-label={`${nombre} ${numero}`}
            onClick={() => alCambiar(valor === numero ? null : numero)}
            className={cn(
              'min-h-11 min-w-11 rounded-full border px-3 font-medium',
              valor === numero ? 'border-verde bg-verde text-white' : 'border-borde bg-superficie text-tinta',
            )}
          >
            {numero}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Bloque({ titulo, children, tenue = false }: { readonly titulo: string; readonly children: ReactNode; readonly tenue?: boolean }) {
  return (
    <div className={cn('rounded-xl p-3', tenue ? 'bg-fondo text-tinta-suave' : 'bg-menta text-tinta')}>
      <p className="text-[12px] font-semibold uppercase tracking-wide opacity-80">{titulo}</p>
      <div className="text-[15px]">{children}</div>
    </div>
  );
}
