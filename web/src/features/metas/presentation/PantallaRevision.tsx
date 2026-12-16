import { useState } from 'react';
import { useAreas } from '@/features/areas';
import { useCheckInsDeRango } from '@/features/check-in';
import { useHabitos } from '@/features/habitos';
import { sumarDias } from '@/shared/fechas.ts';
import { cn } from '@/shared/ui/cn.ts';
import { useGuardarRevision, useRevision } from '../application/useMetas.ts';
import { esquemaRevision, MAXIMO_DE_PRIORIDADES, resumenSemanalPorArea, semanaARevisar, type Revision } from '../domain/revision.ts';
import { claseBotonPrincipal, claseCampo, claseEtiqueta } from './estilos.ts';

interface Props {
  readonly userId: string;
  readonly hoy: string;
  /** Lo que la app hace al cerrar la revisión (p. ej. pasar indicadores en rojo a problemas, HU-64). */
  readonly alGuardar?: () => void;
}

function Formulario({ userId, semana, inicial, alGuardar }: { readonly userId: string; readonly semana: string; readonly inicial: Revision | null; readonly alGuardar?: (() => void) | undefined }) {
  const [funciono, setFunciono] = useState(inicial?.funciono ?? '');
  const [noFunciono, setNoFunciono] = useState(inicial?.noFunciono ?? '');
  const [prioridades, setPrioridades] = useState<readonly string[]>(() => Array.from({ length: MAXIMO_DE_PRIORIDADES }, (_, indice) => inicial?.prioridades[indice] ?? ''));
  const [error, setError] = useState<string | null>(null);
  const [guardada, setGuardada] = useState(false);
  const guardar = useGuardarRevision(userId);

  const enviar = () => {
    const resultado = esquemaRevision.safeParse({ funciono, noFunciono, prioridades });
    if (!resultado.success) {
      setError(resultado.error.issues[0]?.message ?? 'Revisa la revisión');
      return;
    }
    setError(null);
    guardar.mutate(
      { semana, revision: resultado.data },
      {
        onSuccess: () => {
          setGuardada(true);
          alGuardar?.();
        },
        onError: () => setError('No pudimos guardar la revisión. Revisa tu conexión e inténtalo otra vez.'),
      },
    );
  };

  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">Tus respuestas</legend>
      <div className="space-y-1">
        <label htmlFor="revision-funciono" className={claseEtiqueta}>
          ¿Qué funcionó?
        </label>
        <textarea id="revision-funciono" value={funciono} onChange={(evento) => setFunciono(evento.target.value)} className={cn(claseCampo, 'min-h-16 py-2')} />
      </div>
      <div className="space-y-1">
        <label htmlFor="revision-no-funciono" className={claseEtiqueta}>
          ¿Qué no funcionó?
        </label>
        <textarea id="revision-no-funciono" value={noFunciono} onChange={(evento) => setNoFunciono(evento.target.value)} className={cn(claseCampo, 'min-h-16 py-2')} />
      </div>
      {prioridades.map((prioridad, indice) => (
        <div key={indice} className="space-y-1">
          <label htmlFor={`revision-prioridad-${indice}`} className={claseEtiqueta}>
            Prioridad {indice + 1} de la semana que viene
          </label>
          <input
            id={`revision-prioridad-${indice}`}
            value={prioridad}
            onChange={(evento) => setPrioridades((actuales) => actuales.map((actual, posicion) => (posicion === indice ? evento.target.value : actual)))}
            className={claseCampo}
          />
        </div>
      ))}
      {error && (
        <p role="alert" className="text-[13px] text-accion">
          {error}
        </p>
      )}
      {guardada && <output className="block text-[14px] text-tinta">Revisión guardada. Tus prioridades estarán arriba en Hoy.</output>}
      <button type="button" onClick={enviar} disabled={guardar.isPending} className={claseBotonPrincipal}>
        Cerrar la revisión
      </button>
    </fieldset>
  );
}

/** Revisión semanal: KPIs de la semana por área, qué funcionó, qué no y 3 prioridades (HU-40). */
export function PantallaRevision({ userId, hoy, alGuardar }: Props) {
  const semana = semanaARevisar(hoy);
  const domingo = sumarDias(semana, 6);
  const revision = useRevision(userId, semana);
  const areas = useAreas(userId);
  const habitos = useHabitos(userId);
  const checkIns = useCheckInsDeRango(userId, semana, domingo);
  const resumen = resumenSemanalPorArea(
    areas.data ?? [],
    (habitos.data ?? []).map((habito) => ({ id: habito.id, areaId: habito.areaId, nombre: habito.accion, dias: habito.dias, creadoEn: habito.creadoEn })),
    (checkIns.data ?? []).map((checkIn) => ({ habitoId: checkIn.habitoId, fecha: checkIn.fecha, estado: checkIn.estado })),
    semana,
  );

  return (
    <section aria-labelledby="titulo-revision" className="space-y-4">
      <h1 id="titulo-revision" className="font-titulo text-[28px] font-bold text-tinta">
        Revisión semanal
      </h1>
      <p className="text-tinta-suave">
        Semana del {semana} al {domingo}
      </p>
      {resumen.length > 0 && (
        <section aria-labelledby="titulo-resumen-semana" className="space-y-2 rounded-2xl border border-borde bg-superficie p-4">
          <h2 id="titulo-resumen-semana" className="font-semibold text-tinta">
            Tu semana por área
          </h2>
          {resumen.map((area) => (
            <div key={area.areaId} className="space-y-1">
              <h3 className="text-[13px] font-semibold tracking-wide text-tinta-suave uppercase">{area.nombre}</h3>
              <ul className="space-y-1">
                {area.habitos.map((habito) => (
                  <li key={habito.habitoId} className="flex justify-between gap-2 text-[15px] text-tinta">
                    <span>{habito.nombre}</span>
                    <span className="shrink-0">
                      {habito.hechos} de {habito.planeados} días
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
      {revision.isPending ? (
        <p className="text-tinta-suave">Cargando…</p>
      ) : (
        <Formulario key={semana} userId={userId} semana={semana} inicial={revision.data ?? null} alGuardar={alGuardar} />
      )}
    </section>
  );
}
