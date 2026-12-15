import { Clock, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { InsigniaDeArea, useAreas } from '@/features/areas';
import { useHabitos } from '../application/useHabitos.ts';
import { fraseDelPlan, tocaEnFecha } from '../domain/habito.ts';

interface Props {
  readonly userId: string;
  readonly enlaceNuevoHabito: string;
  /** Para las pruebas; por defecto, ahora. */
  readonly hoy?: Date;
}

/** Los hábitos que tocan hoy, escritos como frase (HU-07, criterio 8). Versión mínima de la agenda de Hoy (R1.10). */
export function HabitosDeHoy({ userId, enlaceNuevoHabito, hoy }: Props) {
  // La fecha se fija al montar: no cambia entre renders.
  const [fecha] = useState(() => hoy ?? new Date());
  const habitos = useHabitos(userId);
  const areas = useAreas(userId);

  if (habitos.isPending) return <p className="text-tinta-suave">Cargando…</p>;
  if (habitos.isError) {
    return (
      <p role="alert" className="text-accion">
        No pudimos cargar tus hábitos. Revisa tu conexión.
      </p>
    );
  }

  const deHoy = habitos.data.filter((habito) => tocaEnFecha(habito.dias, fecha));
  const areaPorId = new Map((areas.data ?? []).map((area) => [area.id, area] as const));

  return (
    <div className="space-y-4">
      {habitos.data.length === 0 && (
        <p className="text-tinta-suave">Todavía no tienes hábitos. Crea el primero: por ejemplo, el gimnasio.</p>
      )}
      {habitos.data.length > 0 && deHoy.length === 0 && (
        <p className="text-tinta-suave">Hoy no toca ningún hábito. Descansa también cuenta.</p>
      )}
      {deHoy.length > 0 && (
        <ul aria-label="Hábitos de hoy" className="space-y-2">
          {deHoy.map((habito) => {
            const area = areaPorId.get(habito.areaId);
            return (
              <li key={habito.id} className="flex items-center gap-3 rounded-2xl border border-borde bg-superficie p-4">
                {area && <InsigniaDeArea icono={area.icono} color={area.color} tamano="pequeno" />}
                <span className="flex-1 text-tinta">{fraseDelPlan(habito)}</span>
                {habito.hora && (
                  <span className="flex items-center gap-1 text-[13px] text-tinta-suave">
                    <Clock aria-hidden="true" className="size-3.5" />
                    {habito.hora}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <Link
        to={enlaceNuevoHabito}
        className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-dashed border-borde font-semibold text-verde dark:text-bien"
      >
        <Plus aria-hidden="true" className="size-5" />
        Nuevo hábito
      </Link>
    </div>
  );
}
