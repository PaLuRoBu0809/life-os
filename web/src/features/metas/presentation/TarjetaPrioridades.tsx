import { useRevision } from '../application/useMetas.ts';
import { semanaDeLasPrioridades } from '../domain/revision.ts';

interface Props {
  readonly userId: string;
  readonly hoy: string;
}

/** En Hoy, arriba de la agenda: las 3 prioridades de la última revisión (HU-40). Sin revisión, no ocupa espacio. */
export function TarjetaPrioridades({ userId, hoy }: Props) {
  const revision = useRevision(userId, semanaDeLasPrioridades(hoy));
  const prioridades = revision.data?.prioridades ?? [];
  if (prioridades.length === 0) return null;
  return (
    <section aria-labelledby="titulo-prioridades" className="rounded-2xl border border-borde bg-superficie p-4">
      <h2 id="titulo-prioridades" className="font-semibold text-tinta">
        Tus prioridades de la semana
      </h2>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-tinta">
        {prioridades.map((prioridad) => (
          <li key={prioridad}>{prioridad}</li>
        ))}
      </ol>
    </section>
  );
}
