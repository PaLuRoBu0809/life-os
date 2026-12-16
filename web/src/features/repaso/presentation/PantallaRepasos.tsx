import { useState } from 'react';
import { fechaLocal } from '@/shared/fechas.ts';
import { cn } from '@/shared/ui/cn.ts';
import { usePreguntas, useResponderRepaso } from '../application/useRepaso.ts';
import { CALIFICACIONES, NOMBRE_DE_CALIFICACION, repasosDeHoy, type Calificacion } from '../domain/repaso.ts';
import { claseBotonSecundario } from './estilos.ts';

interface Props {
  readonly userId: string;
  /** Para las pruebas; por defecto, ahora. */
  readonly ahora?: Date;
}

const ORDEN: readonly Calificacion[] = [CALIFICACIONES.OTRA_VEZ, CALIFICACIONES.DIFICIL, CALIFICACIONES.BIEN, CALIFICACIONES.FACIL];

/** "Repasos de hoy": una pregunta a la vez, ver la respuesta y calificarse (HU-56, 27). */
export function PantallaRepasos({ userId, ahora }: Props) {
  const preguntas = usePreguntas(userId);
  const responder = useResponderRepaso(userId);
  const [mostrando, setMostrando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hoy] = useState(() => fechaLocal(ahora ?? new Date()));
  const pendientes = preguntas.data ? repasosDeHoy(preguntas.data, hoy) : [];
  const actual = pendientes[0];

  const calificarActual = (calificacion: Calificacion) => {
    if (!actual) return;
    setError(null);
    responder.mutate(
      { preguntaId: actual.pregunta.id, estadoFsrs: actual.pregunta.estadoFsrs, calificacion, ahora: ahora ?? new Date(), hoy },
      { onSuccess: () => setMostrando(false), onError: () => setError('No pudimos guardar tu respuesta. Revisa tu conexión e inténtalo otra vez.') },
    );
  };

  return (
    <section aria-labelledby="titulo-repasos" className="space-y-4">
      <h1 id="titulo-repasos" className="font-titulo text-[28px] font-bold text-tinta">
        Repasos de hoy
      </h1>
      {preguntas.isPending && <p className="text-tinta-suave">Cargando…</p>}
      {preguntas.isError && (
        <p role="alert" className="text-accion">
          No pudimos cargar tus repasos. Revisa tu conexión.
        </p>
      )}
      {preguntas.isSuccess && !actual && (
        <p className="text-tinta-suave">{preguntas.data.length === 0 ? 'Aún no tienes preguntas. Créalas desde una nota con "Crear preguntas".' : 'No tienes repasos pendientes hoy.'}</p>
      )}
      {actual && (
        <>
          <p className="text-[14px] text-tinta-suave">{pendientes.length === 1 ? 'Te queda 1 repaso' : `Te quedan ${pendientes.length} repasos`}</p>
          <article className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
            {actual.atrasado && <p className="text-[13px] font-semibold text-accion">Atrasado</p>}
            <h2 className="text-[18px] font-semibold text-tinta">{actual.pregunta.enunciado}</h2>
            {mostrando ? (
              <p className="whitespace-pre-line text-tinta">{actual.pregunta.respuesta}</p>
            ) : (
              <button type="button" onClick={() => setMostrando(true)} className={cn(claseBotonSecundario, 'w-full')}>
                Mostrar respuesta
              </button>
            )}
          </article>
          {mostrando && (
            <fieldset className="space-y-2">
              <legend className="text-[14px] font-medium text-tinta-suave">¿Qué tan bien la recordaste?</legend>
              <div className="grid grid-cols-2 gap-2">
                {ORDEN.map((calificacion) => (
                  <button key={calificacion} type="button" disabled={responder.isPending} onClick={() => calificarActual(calificacion)} className={cn(claseBotonSecundario, 'min-h-12')}>
                    {NOMBRE_DE_CALIFICACION[calificacion]}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {error && (
            <p role="alert" className="text-[13px] text-accion">
              {error}
            </p>
          )}
        </>
      )}
    </section>
  );
}
