import { FolderKanban, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { claseBotonPrincipal, claseBotonSecundario, claseCampo, claseEtiqueta } from '../../fuerza/presentation/estilos.ts';
import { useCrearProyecto, useProyectos } from '../application/useProyectos.ts';
import { ESTADOS_DE_PROYECTO, esquemaNuevoProyecto, ultimoSiguientePaso } from '../domain/proyecto.ts';

export interface AreaParaProyecto {
  readonly id: string;
  readonly nombre: string;
}

interface Props {
  readonly userId: string;
  readonly areas: readonly AreaParaProyecto[];
  readonly caminoDelProyecto: (proyectoId: string) => string;
}

const NOMBRE_DE_ESTADO = { ACTIVO: 'Activo', PAUSADO: 'En pausa', TERMINADO: 'Terminado' } as const;

function NuevoProyecto({ userId, areas, alTerminar }: { readonly userId: string; readonly areas: readonly AreaParaProyecto[]; readonly alTerminar: () => void }) {
  const [nombre, setNombre] = useState('');
  const [areaId, setAreaId] = useState(areas[0]?.id ?? '');
  const [error, setError] = useState<string | null>(null);
  const crear = useCrearProyecto(userId);

  const enviar = () => {
    const resultado = esquemaNuevoProyecto.safeParse({ nombre, areaId });
    if (!resultado.success) {
      setError(resultado.error.issues[0]?.message ?? 'Revisa los datos');
      return;
    }
    crear.mutate(resultado.data, { onSuccess: alTerminar, onError: () => setError('No pudimos crear el proyecto. Inténtalo de nuevo.') });
  };

  return (
    <fieldset className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
      <legend className="sr-only">Nuevo proyecto</legend>
      <div className="space-y-1">
        <label htmlFor="proyecto-nombre" className={claseEtiqueta}>
          Nombre
        </label>
        <input id="proyecto-nombre" value={nombre} onChange={(evento) => setNombre(evento.target.value)} className={claseCampo} />
      </div>
      <div className="space-y-1">
        <label htmlFor="proyecto-area" className={claseEtiqueta}>
          Área
        </label>
        <select id="proyecto-area" value={areaId} onChange={(evento) => setAreaId(evento.target.value)} className={claseCampo}>
          {areas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.nombre}
            </option>
          ))}
        </select>
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-accion">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={enviar} disabled={crear.isPending} className={claseBotonPrincipal}>
          Crear proyecto
        </button>
        <button type="button" onClick={alTerminar} className={claseBotonSecundario}>
          Cancelar
        </button>
      </div>
    </fieldset>
  );
}

/** Proyectos con su siguiente paso (HU-62). */
export function PantallaProyectos({ userId, areas, caminoDelProyecto }: Props) {
  const proyectos = useProyectos(userId);
  const [creando, setCreando] = useState(false);

  return (
    <section aria-labelledby="titulo-proyectos" className="space-y-4">
      <h1 id="titulo-proyectos" className="font-titulo text-[28px] font-bold text-tinta">
        Proyectos
      </h1>
      {proyectos.isPending && <p className="text-tinta-suave">Cargando…</p>}
      {proyectos.isError && (
        <p role="alert" className="text-accion">
          No pudimos cargar tus proyectos. Revisa tu conexión.
        </p>
      )}
      {proyectos.data?.length === 0 && !creando && <p className="text-tinta-suave">Aún no tienes proyectos.</p>}
      {areas.length === 0 && <p className="text-tinta-suave">Primero crea un área (por ejemplo, Negocio) en la pestaña Áreas.</p>}
      {creando ? (
        <NuevoProyecto userId={userId} areas={areas} alTerminar={() => setCreando(false)} />
      ) : (
        areas.length > 0 && (
          <button type="button" onClick={() => setCreando(true)} className={`${claseBotonSecundario} flex w-full items-center justify-center gap-2`}>
            <Plus aria-hidden="true" className="size-5" />
            Nuevo proyecto
          </button>
        )
      )}
      <ul className="space-y-2">
        {proyectos.data?.map((proyecto) => {
          const paso = ultimoSiguientePaso(proyecto.registros);
          return (
            <li key={proyecto.id}>
              <Link to={caminoDelProyecto(proyecto.id)} className="flex items-start gap-3 rounded-2xl border border-borde bg-superficie p-4">
                <FolderKanban aria-hidden="true" className="mt-0.5 size-5 text-verde dark:text-bien" />
                <span className="flex-1">
                  <span className="block font-semibold text-tinta">{proyecto.nombre}</span>
                  <span className="block text-[14px] text-tinta-suave">{paso?.siguientePaso ? `Siguiente: ${paso.siguientePaso}` : 'Sin siguiente paso todavía'}</span>
                </span>
                {proyecto.estado !== ESTADOS_DE_PROYECTO.ACTIVO && <span className="text-[13px] text-tinta-suave">{NOMBRE_DE_ESTADO[proyecto.estado]}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
