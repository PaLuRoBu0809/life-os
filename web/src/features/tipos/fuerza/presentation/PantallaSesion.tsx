import { ArrowLeft, Dumbbell } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useContextoDeRutina, useEjercicios, useGuardarSesion, useRutinas, useSesionDeFuerza } from '../application/useFuerza.ts';
import {
  adoptarPlanDeHoy,
  construirSesionPorGuardar,
  iniciarSesion,
  quitarSerie,
  registrarSerie,
  terminarDescanso,
  totalDeSeries,
  type CierreDeSesion,
  type SesionEnCurso,
} from '../domain/sesion.ts';
import { claseBotonPrincipal, claseBotonSecundario } from './estilos.ts';
import { ResumenSesion, type EjercicioDelResumen } from './ResumenSesion.tsx';
import { TarjetaEjercicio } from './TarjetaEjercicio.tsx';
import { TemporizadorDescanso } from './TemporizadorDescanso.tsx';

interface Props {
  readonly userId: string;
  readonly habitoId: string;
  readonly frase: string;
  readonly fecha: string;
  readonly enlaceRutinas: string;
  readonly alTerminar: () => void;
  readonly alCancelar: () => void;
  /** Para pruebas. */
  readonly ahora?: () => number;
}

const MENSAJE_SIN_CONEXION = 'Sin conexión: tu sesión queda guardada en este teléfono. Inténtalo cuando vuelva la señal.';
const MENSAJE_ERROR = 'No pudimos guardar. Tu sesión sigue en este teléfono; inténtalo de nuevo.';

function ElegirRutina({ userId, enlaceRutinas, alElegir }: { readonly userId: string; readonly enlaceRutinas: string; readonly alElegir: (rutinaId: string) => void }) {
  const rutinas = useRutinas(userId);
  if (rutinas.isPending) return <p className="text-tinta-suave">Cargando…</p>;
  if (rutinas.isError) return <p role="alert" className="text-accion">No pudimos cargar tus rutinas. Revisa tu conexión.</p>;
  return (
    <div className="space-y-3">
      <p className="text-tinta-suave">¿Qué rutina haces hoy?</p>
      {rutinas.data.length === 0 && <p className="text-tinta">Primero crea una rutina con sus ejercicios.</p>}
      {rutinas.data.map((rutina) => (
        <button
          key={rutina.id}
          type="button"
          onClick={() => alElegir(rutina.id)}
          className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-borde bg-superficie px-4 text-left font-semibold text-tinta"
        >
          <Dumbbell aria-hidden="true" className="size-5 text-verde" />
          {rutina.nombre}
        </button>
      ))}
      <Link to={enlaceRutinas} className="flex min-h-11 items-center justify-center rounded-xl border border-dashed border-borde font-semibold text-verde dark:text-bien">
        Crear o editar rutinas
      </Link>
    </div>
  );
}

/** Sesión de gimnasio (spec 005): ejercicios de la rutina en orden, series, descanso y resumen. */
export function PantallaSesion({ userId, habitoId, frase, fecha, enlaceRutinas, alTerminar, alCancelar, ahora = Date.now }: Props) {
  const sesionGuardada = useSesionDeFuerza((estado) => estado.sesion);
  const fijar = useSesionDeFuerza((estado) => estado.fijar);
  const [cerrando, setCerrando] = useState(false);
  const [mensajeDeError, setMensajeDeError] = useState<string | null>(null);
  const sesion = sesionGuardada?.habitoId === habitoId ? sesionGuardada : null;
  const ejercicios = useEjercicios(userId);
  const rutinas = useRutinas(userId);
  const contexto = useContextoDeRutina(userId, sesion?.rutinaId ?? null, habitoId, sesion?.fecha ?? fecha);
  const guardar = useGuardarSesion(userId);

  const cambiar = (siguiente: SesionEnCurso) => fijar(siguiente);

  const encabezado = (
    <header className="space-y-2">
      <button type="button" onClick={alCancelar} className="-ml-2 flex min-h-11 items-center gap-1 px-2 text-tinta-suave">
        <ArrowLeft aria-hidden="true" className="size-5" />
        Volver
      </button>
      <h1 className="font-titulo text-[24px] font-bold text-tinta">{frase}</h1>
    </header>
  );

  if (sesionGuardada && !sesion) {
    return (
      <section className="space-y-4">
        {encabezado}
        <p className="text-tinta">Tienes una sesión sin guardar de otro hábito o día ({sesionGuardada.fecha}).</p>
        <button type="button" onClick={() => fijar(null)} className={claseBotonSecundario}>
          Descartarla y empezar
        </button>
      </section>
    );
  }

  if (!sesion) {
    return (
      <section className="space-y-4">
        {encabezado}
        <ElegirRutina userId={userId} enlaceRutinas={enlaceRutinas} alElegir={(rutinaId) => fijar(iniciarSesion(habitoId, rutinaId, fecha, ahora()))} />
      </section>
    );
  }

  const rutina = rutinas.data?.find((candidata) => candidata.id === sesion.rutinaId);
  const porId = new Map((ejercicios.data ?? []).map((ejercicio) => [ejercicio.id, ejercicio] as const));
  if (rutinas.isPending || ejercicios.isPending || contexto.isPending) return <p className="text-tinta-suave">Cargando…</p>;
  if (!rutina || contexto.isError) {
    return (
      <section className="space-y-4">
        {encabezado}
        <p role="alert" className="text-accion">
          No pudimos cargar la rutina. Revisa tu conexión; lo que registraste sigue en este teléfono.
        </p>
      </section>
    );
  }

  const items: readonly EjercicioDelResumen[] = rutina.ejercicios.flatMap((ejercicioId) => {
    const ejercicio = porId.get(ejercicioId);
    if (!ejercicio) return [];
    const vigente = contexto.data.planes[ejercicioId] ?? null;
    return [
      {
        ejercicio,
        series: sesion.series[ejercicioId] ?? [],
        anterior: contexto.data.anteriores[ejercicioId] ?? null,
        plan: vigente ?? sesion.planesDeHoy[ejercicioId] ?? null,
        planVigenteId: vigente?.id ?? null,
      },
    ];
  });

  const guardarSesion = (cierre: CierreDeSesion) => {
    setMensajeDeError(null);
    guardar.mutate(construirSesionPorGuardar(sesion, cierre, ahora(), contexto.data.checkInDeHoy), {
      onSuccess: () => {
        fijar(null);
        alTerminar();
      },
      onError: () => setMensajeDeError(navigator.onLine ? MENSAJE_ERROR : MENSAJE_SIN_CONEXION),
    });
  };

  if (cerrando) {
    return (
      <ResumenSesion
        ejercicios={items}
        fecha={sesion.fecha}
        guardando={guardar.isPending}
        mensajeDeError={mensajeDeError}
        alGuardar={guardarSesion}
        alVolver={() => setCerrando(false)}
      />
    );
  }

  return (
    <section aria-label={`Sesión de ${rutina.nombre}`} className="space-y-4">
      {encabezado}
      <p className="text-tinta-suave">Rutina: {rutina.nombre}</p>
      {sesion.descanso && <TemporizadorDescanso descanso={sesion.descanso} ahora={ahora} alSaltar={() => cambiar(terminarDescanso(sesion))} />}
      {items.map((item) => (
        <TarjetaEjercicio
          key={item.ejercicio.id}
          ejercicio={item.ejercicio}
          anterior={item.anterior}
          plan={item.plan}
          series={item.series}
          alAdoptarPropuesta={(plan) => cambiar(adoptarPlanDeHoy(sesion, item.ejercicio.id, plan))}
          alGuardarSerie={(serie) => cambiar(registrarSerie(sesion, item.ejercicio.id, { ...serie, id: crypto.randomUUID() }, item.ejercicio.descansoSegundos, ahora()))}
          alQuitarSerie={(serieId) => cambiar(quitarSerie(sesion, item.ejercicio.id, serieId))}
        />
      ))}
      <button type="button" onClick={() => setCerrando(true)} disabled={totalDeSeries(sesion) === 0} className={claseBotonPrincipal}>
        Terminar sesión
      </button>
      <button type="button" onClick={() => fijar(null)} className="min-h-11 w-full text-[14px] text-tinta-suave">
        Descartar sesión
      </button>
    </section>
  );
}
