import { AlertTriangle } from 'lucide-react';
import { fraseDelPlan } from '@/features/habitos';
import { useConstancias } from '../application/useConstancias.ts';
import { MENSAJE_DOS_FALLOS } from '../domain/constancia.ts';
import { DiasDeConstancia } from './DiasDeConstancia.tsx';

interface Props {
  readonly userId: string;
  readonly hoy: string;
}

/** Constancia de 28 días por hábito (HU-39). */
export function PantallaProgreso({ userId, hoy }: Props) {
  const { datos, cargando, error } = useConstancias(userId, hoy);
  return (
    <section aria-labelledby="titulo-progreso" className="space-y-4">
      <h1 id="titulo-progreso" className="font-titulo text-[28px] font-bold text-tinta">
        Progreso
      </h1>
      <p className="text-tinta-suave">Tu constancia de las últimas 4 semanas: el % de días cumplidos entre los que tocaban.</p>
      {cargando && <p className="text-tinta-suave">Cargando…</p>}
      {error && (
        <p role="alert" className="text-accion">
          No pudimos cargar tu progreso. Revisa tu conexión.
        </p>
      )}
      {datos?.length === 0 && <p className="text-tinta-suave">Cuando tengas hábitos, aquí verás su constancia.</p>}
      <ul className="space-y-3">
        {datos?.map(({ habito, constancia, dias }) => (
          <li key={habito.id} aria-label={fraseDelPlan(habito)} className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
            <div className="flex items-start gap-3">
              <p className="flex-1 text-tinta">{fraseDelPlan(habito)}</p>
              <p className="font-titulo text-[24px] font-bold text-tinta">{constancia.porcentaje === null ? '—' : `${constancia.porcentaje} %`}</p>
            </div>
            <DiasDeConstancia dias={dias} />
            {constancia.dosFallosSeguidos && (
              <p className="flex items-center gap-2 text-[14px] font-medium text-accion">
                <AlertTriangle aria-hidden="true" className="size-4" />
                {MENSAJE_DOS_FALLOS}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
