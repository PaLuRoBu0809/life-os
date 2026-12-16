import { ArrowLeft } from 'lucide-react';
import { NotasEnlazadas } from '@/features/notas';
import { claseCampo, claseEtiqueta } from '../../fuerza/presentation/estilos.ts';
import { useCambiarEstadoDeProyecto, useProyectos } from '../application/useProyectos.ts';
import { bloqueosAbiertos, ESTADOS_DE_PROYECTO, ultimoSiguientePaso, type EstadoDeProyecto } from '../domain/proyecto.ts';
import { SeccionOkr } from './SeccionOkr.tsx';
import { SeccionProblemas } from './SeccionProblemas.tsx';
import { SeccionScorecard } from './SeccionScorecard.tsx';

interface Props {
  readonly userId: string;
  readonly proyectoId: string;
  readonly hoy: string;
  readonly alVolver: () => void;
}

const NOMBRE_DE_ESTADO: Readonly<Record<EstadoDeProyecto, string>> = { ACTIVO: 'Activo', PAUSADO: 'En pausa', TERMINADO: 'Terminado' };

/** Un proyecto: siguiente paso y bloqueos arriba (HU-62), OKR (HU-63), Scorecard y problemas (HU-64), notas. */
export function PantallaProyecto({ userId, proyectoId, hoy, alVolver }: Props) {
  const proyectos = useProyectos(userId);
  const cambiarEstado = useCambiarEstadoDeProyecto(userId);
  const proyecto = proyectos.data?.find((actual) => actual.id === proyectoId);

  if (proyectos.isPending) return <p className="text-tinta-suave">Cargando…</p>;
  if (!proyecto) {
    return (
      <p role="alert" className="text-accion">
        No encontramos ese proyecto. Vuelve a Proyectos.
      </p>
    );
  }

  const paso = ultimoSiguientePaso(proyecto.registros);
  const bloqueos = bloqueosAbiertos(proyecto.registros);

  return (
    <section aria-labelledby="titulo-proyecto" className="space-y-5">
      <header className="space-y-2">
        <button type="button" onClick={alVolver} className="-ml-2 flex min-h-11 items-center gap-1 px-2 text-tinta-suave">
          <ArrowLeft aria-hidden="true" className="size-5" />
          Proyectos
        </button>
        <h1 id="titulo-proyecto" className="font-titulo text-[24px] font-bold text-tinta">
          {proyecto.nombre}
        </h1>
      </header>

      <section aria-label="Lo que sigue" className="space-y-2 rounded-2xl border-2 border-verde bg-superficie p-4">
        <p className={claseEtiqueta}>Siguiente paso</p>
        <p className="text-[18px] font-semibold text-tinta">{paso?.siguientePaso ?? 'Aún no lo escribes: agrégalo en tu próximo registro.'}</p>
        {paso && <p className="text-[13px] text-tinta-suave">Del registro del {paso.fecha}</p>}
        {bloqueos && (
          <p className="text-[14px] text-accion">
            <span className="font-semibold">Bloqueos abiertos:</span> {bloqueos}
          </p>
        )}
      </section>

      <SeccionOkr userId={userId} proyecto={proyecto} hoy={hoy} />
      <SeccionScorecard userId={userId} proyecto={proyecto} hoy={hoy} />
      <SeccionProblemas userId={userId} proyectoId={proyecto.id} />
      <NotasEnlazadas userId={userId} enlace={{ entidad: 'PROYECTO', entidadId: proyecto.id }} />

      <div className="space-y-1">
        <label htmlFor="estado-proyecto" className={claseEtiqueta}>
          Estado del proyecto
        </label>
        <select
          id="estado-proyecto"
          value={proyecto.estado}
          onChange={(evento) => cambiarEstado.mutate({ id: proyecto.id, estado: evento.target.value as EstadoDeProyecto })}
          className={claseCampo}
        >
          {Object.values(ESTADOS_DE_PROYECTO).map((estado) => (
            <option key={estado} value={estado}>
              {NOMBRE_DE_ESTADO[estado]}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
