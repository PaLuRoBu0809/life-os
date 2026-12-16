import { Bell } from 'lucide-react';
import { useState } from 'react';
import { useGuardarPreferencias, usePreferencias, useRecordatoriosDelDispositivo } from '../application/useRecordatorios.ts';
import { ESTADOS_DE_RECORDATORIOS, esquemaPreferencias, type Preferencias } from '../domain/preferencias.ts';

const claseCampo = 'min-h-11 w-full rounded-xl border border-borde bg-fondo px-3 text-[16px] text-tinta';
const claseEtiqueta = 'block text-[13px] font-medium text-tinta-suave';

const MENSAJES = {
  [ESTADOS_DE_RECORDATORIOS.NO_SOPORTADO]: 'Este navegador no recibe recordatorios. En iPhone, instala la app en tu inicio y ábrela desde ahí.',
  [ESTADOS_DE_RECORDATORIOS.SIN_CONFIGURAR]: 'Los recordatorios aún no están configurados en esta versión de la app.',
  [ESTADOS_DE_RECORDATORIOS.BLOQUEADO]: 'Bloqueaste las notificaciones. Actívalas en los ajustes del navegador para esta app.',
  [ESTADOS_DE_RECORDATORIOS.INACTIVO]: 'Te avisamos a la hora de cada hábito si aún no lo registraste.',
  [ESTADOS_DE_RECORDATORIOS.ACTIVO]: 'Activos en este dispositivo.',
} as const;

function FormularioPreferencias({ userId, iniciales }: { readonly userId: string; readonly iniciales: Preferencias }) {
  const guardar = useGuardarPreferencias(userId);
  const [limite, setLimite] = useState(String(iniciales.limiteDiario));
  const [desde, setDesde] = useState(iniciales.silencioDesde);
  const [hasta, setHasta] = useState(iniciales.silencioHasta);
  const [error, setError] = useState<string | null>(null);

  const enviar = () => {
    const resultado = esquemaPreferencias.safeParse({ limiteDiario: limite === '' ? undefined : Number(limite), silencioDesde: desde, silencioHasta: hasta });
    if (!resultado.success) {
      setError(resultado.error.issues[0]?.message ?? 'Revisa los datos');
      return;
    }
    setError(null);
    guardar.mutate(resultado.data, { onError: () => setError('No pudimos guardar. Inténtalo de nuevo.') });
  };

  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">Límite y silencio</legend>
      <div className="space-y-1">
        <label htmlFor="limite-recordatorios" className={claseEtiqueta}>
          Máximo de avisos al día
        </label>
        <input id="limite-recordatorios" type="number" inputMode="numeric" value={limite} onChange={(evento) => setLimite(evento.target.value)} className={`${claseCampo} w-24`} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label htmlFor="silencio-desde" className={claseEtiqueta}>
            Silencio desde
          </label>
          <input id="silencio-desde" type="time" value={desde} onChange={(evento) => setDesde(evento.target.value)} className={claseCampo} />
        </div>
        <div className="space-y-1">
          <label htmlFor="silencio-hasta" className={claseEtiqueta}>
            Hasta
          </label>
          <input id="silencio-hasta" type="time" value={hasta} onChange={(evento) => setHasta(evento.target.value)} className={claseCampo} />
        </div>
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-accion">
          {error}
        </p>
      )}
      {guardar.isSuccess && !error && <output className="block text-[13px] text-bien">Guardado</output>}
      <button type="button" onClick={enviar} disabled={guardar.isPending} className="min-h-11 rounded-xl bg-verde px-5 font-semibold text-white disabled:opacity-50">
        {guardar.isPending ? 'Guardando…' : 'Guardar'}
      </button>
    </fieldset>
  );
}

/** Recordatorios en Cuenta: activar en este dispositivo, límite diario y silencio (HU-09, 10). */
export function TarjetaRecordatorios({ userId }: { readonly userId: string }) {
  const { estado, activar, desactivar } = useRecordatoriosDelDispositivo(userId);
  const preferencias = usePreferencias(userId);
  const fallo = activar.error instanceof Error && activar.error.message === 'PERMISO_DENEGADO' ? 'Sin permiso no podemos avisarte.' : activar.isError ? 'No pudimos activar los recordatorios. Inténtalo de nuevo.' : null;

  return (
    <section aria-labelledby="titulo-recordatorios" className="space-y-4 rounded-2xl border border-borde bg-superficie p-4">
      <h2 id="titulo-recordatorios" className="flex items-center gap-2 font-semibold text-tinta">
        <Bell aria-hidden="true" className="size-5 text-verde dark:text-bien" />
        Recordatorios
      </h2>
      <p className="text-[14px] text-tinta-suave">{MENSAJES[estado]}</p>
      {estado === ESTADOS_DE_RECORDATORIOS.INACTIVO && (
        <button type="button" onClick={() => activar.mutate()} disabled={activar.isPending} className="min-h-11 rounded-xl bg-verde px-5 font-semibold text-white disabled:opacity-50">
          {activar.isPending ? 'Activando…' : 'Activar recordatorios'}
        </button>
      )}
      {estado === ESTADOS_DE_RECORDATORIOS.ACTIVO && (
        <button type="button" onClick={() => desactivar.mutate()} disabled={desactivar.isPending} className="min-h-11 rounded-xl border border-borde px-4 font-medium text-tinta">
          Apagar en este dispositivo
        </button>
      )}
      {fallo && (
        <p role="alert" className="text-[13px] text-accion">
          {fallo}
        </p>
      )}
      {preferencias.data ? (
        <FormularioPreferencias userId={userId} iniciales={preferencias.data} />
      ) : preferencias.isError ? (
        <p className="text-[13px] text-accion">No pudimos cargar tus preferencias.</p>
      ) : (
        <p className="text-tinta-suave">Cargando…</p>
      )}
    </section>
  );
}
