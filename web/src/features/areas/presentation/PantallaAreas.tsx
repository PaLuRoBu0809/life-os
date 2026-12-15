import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAreas } from '../application/useAreas.ts';
import { FormularioArea } from './FormularioArea.tsx';
import { InsigniaDeArea } from './InsigniaDeArea.tsx';

interface Props {
  readonly userId: string;
  /** Camino del asistente con el área preseleccionada. */
  readonly enlaceNuevoHabito: (areaId: string) => string;
}

/** Tus áreas y crear una nueva (HU-14). */
export function PantallaAreas({ userId, enlaceNuevoHabito }: Props) {
  const areas = useAreas(userId);

  return (
    <section aria-labelledby="titulo-areas" className="space-y-6">
      <h1 id="titulo-areas" className="font-titulo text-[28px] font-bold text-tinta">
        Tus áreas
      </h1>

      {areas.isPending && <p className="text-tinta-suave">Cargando…</p>}
      {areas.isError && (
        <p role="alert" className="text-accion">
          No pudimos cargar tus áreas. Revisa tu conexión.
        </p>
      )}
      {areas.data?.length === 0 && (
        <p className="text-tinta-suave">Aún no tienes áreas. Crea la primera: por ejemplo, Salud.</p>
      )}
      {areas.data && areas.data.length > 0 && (
        <ul className="space-y-2">
          {areas.data.map((area) => (
            <li key={area.id} className="flex items-center gap-3 rounded-2xl border border-borde bg-superficie p-3">
              <InsigniaDeArea icono={area.icono} color={area.color} />
              <span className="flex-1 font-medium text-tinta">{area.nombre}</span>
              <Link
                to={enlaceNuevoHabito(area.id)}
                aria-label={`Nuevo hábito en ${area.nombre}`}
                className="flex min-h-11 items-center gap-1 rounded-xl px-3 text-[14px] font-semibold text-verde dark:text-bien"
              >
                <Plus aria-hidden="true" className="size-4" />
                Hábito
              </Link>
            </li>
          ))}
        </ul>
      )}

      <FormularioArea userId={userId} />
    </section>
  );
}
