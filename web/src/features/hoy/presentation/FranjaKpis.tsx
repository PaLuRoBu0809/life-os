import { ArrowDownRight, ArrowRight, ArrowUpRight, Minus } from 'lucide-react';
import { cn } from '@/shared/ui/cn.ts';
import type { ColorDeTendencia, KpiDeHoy, Tendencia } from '../domain/kpis.ts';

const CLASE_DE_COLOR: Readonly<Record<ColorDeTendencia, string>> = {
  BIEN: 'text-bien',
  ATENCION: 'text-accion',
  NEUTRO: 'text-tinta-suave',
};

const ICONO_DE_TENDENCIA: Readonly<Record<Tendencia, typeof ArrowUpRight>> = {
  SUBE: ArrowUpRight,
  BAJA: ArrowDownRight,
  IGUAL: ArrowRight,
  EN_RANGO: ArrowRight,
  FUERA_DE_RANGO: ArrowRight,
  SIN_REFERENCIA: Minus,
};

const TEXTO_DE_TENDENCIA: Readonly<Record<Tendencia, string>> = {
  SUBE: 'sube',
  BAJA: 'baja',
  IGUAL: 'igual',
  EN_RANGO: 'en rango',
  FUERA_DE_RANGO: 'fuera de rango',
  SIN_REFERENCIA: 'sin semana anterior',
};

const numero = (valor: number | null): string => (valor === null ? '—' : valor.toLocaleString('es-CO', { maximumFractionDigits: 1 }));

function TarjetaKpi({ kpi }: { readonly kpi: KpiDeHoy }) {
  const Icono = ICONO_DE_TENDENCIA[kpi.tendencia.tendencia];
  const delta = kpi.tendencia.deltaPct;
  const meta = kpi.rango ? `${numero(kpi.rango[0])}–${numero(kpi.rango[1])}` : kpi.meta === null ? null : numero(kpi.meta);
  return (
    <li aria-label={kpi.nombre} className="w-40 shrink-0 snap-start space-y-2 rounded-2xl border border-borde bg-superficie p-3">
      <p className="truncate text-[13px] text-tinta-suave" title={kpi.frase}>
        {kpi.nombre}
      </p>
      <p className="font-titulo text-[22px] font-bold leading-none text-tinta">
        {numero(kpi.valor)}
        {meta && <span className="text-[14px] font-medium text-tinta-suave"> / {meta}</span>}
        <span className="ml-1 text-[12px] font-medium text-tinta-suave">{kpi.unidad}</span>
      </p>
      {kpi.progreso !== null && (
        <div className="h-1.5 rounded-full bg-borde">
          <div aria-hidden="true" className="h-full rounded-full bg-verde dark:bg-bien" style={{ width: `${kpi.progreso}%` }} />
          <span className="sr-only">{kpi.progreso} % de la meta</span>
        </div>
      )}
      <p className={cn('flex items-center gap-1 text-[12px] font-semibold', CLASE_DE_COLOR[kpi.tendencia.color])}>
        <Icono aria-hidden="true" className="size-3.5" />
        {delta === null || kpi.tendencia.tendencia === 'IGUAL' ? TEXTO_DE_TENDENCIA[kpi.tendencia.tendencia] : `${delta > 0 ? '+' : ''}${numero(delta)} %`}
        <span className="sr-only">frente a la semana anterior</span>
      </p>
    </li>
  );
}

/** Hasta 5 KPIs con valor, meta, barra y tendencia (HU-06). */
export function FranjaKpis({ kpis }: { readonly kpis: readonly KpiDeHoy[] }) {
  if (kpis.length === 0) return null;
  return (
    <ul aria-label="Tus números" className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1">
      {kpis.map((kpi) => (
        <TarjetaKpi key={kpi.habitoId} kpi={kpi} />
      ))}
    </ul>
  );
}
