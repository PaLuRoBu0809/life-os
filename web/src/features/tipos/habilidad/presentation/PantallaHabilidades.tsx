import { ArrowRight, Plus, X } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { lunesDeLaSemana } from '@/shared/fechas.ts';
import { cn } from '@/shared/ui/cn.ts';
import { claseBotonPrincipal, claseBotonSecundario, claseCampo, claseEtiqueta } from '../../fuerza/presentation/estilos.ts';
import { useActualizarHabilidad, useConectar, useCrearHabilidad, useDesconectar, useHabilidades, useRelaciones } from '../application/useHabilidades.ts';
import { esquemaNuevaHabilidad, nivelesDelGrafo, NIVEL_PERCIBIDO, tiempoEnRoadmap, validarConexion, type Habilidad, type Relacion } from '../domain/habilidad.ts';
import { SIN_RETENCION, type Retencion } from '../domain/retencion.ts';
import { CLASE_DE_RETENCION, describirRetencion } from './estilos.ts';

const GrafoHabilidades = lazy(() => import('./GrafoHabilidades.tsx'));

const VISTAS = { LISTA: 'LISTA', GRAFO: 'GRAFO' } as const;
type Vista = (typeof VISTAS)[keyof typeof VISTAS];

const SIN_RETENCIONES: ReadonlyMap<string, Retencion> = new Map();
const NIVELES_PERCIBIDOS = Array.from({ length: NIVEL_PERCIBIDO.MAXIMO }, (_, indice) => indice + 1);

interface Props {
  readonly userId: string;
  readonly hoy: string;
  /** Retención por habilidad (HU-67), calculada con los repasos FSRS. */
  readonly retenciones?: ReadonlyMap<string, Retencion>;
}

function NuevaHabilidad({ userId, alTerminar }: { readonly userId: string; readonly alTerminar: () => void }) {
  const [nombre, setNombre] = useState('');
  const [nivelPercibido, setNivelPercibido] = useState(1);
  const [enRoadmap, setEnRoadmap] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const crear = useCrearHabilidad(userId);

  const enviar = () => {
    const resultado = esquemaNuevaHabilidad.safeParse({ nombre, nivelPercibido, enRoadmap });
    if (!resultado.success) {
      setError(resultado.error.issues[0]?.message ?? 'Revisa los datos');
      return;
    }
    crear.mutate(resultado.data, { onSuccess: alTerminar, onError: () => setError('No pudimos crear la habilidad. Inténtalo de nuevo.') });
  };

  return (
    <fieldset className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
      <legend className="sr-only">Nueva habilidad</legend>
      <div className="space-y-1">
        <label htmlFor="habilidad-nombre" className={claseEtiqueta}>
          Nombre
        </label>
        <input id="habilidad-nombre" value={nombre} onChange={(evento) => setNombre(evento.target.value)} className={claseCampo} placeholder="Python, NumPy, agentes de IA…" />
      </div>
      <div className="space-y-1">
        <label htmlFor="habilidad-nivel" className={claseEtiqueta}>
          ¿Qué tanto la dominas? (1 a 5)
        </label>
        <select id="habilidad-nivel" value={nivelPercibido} onChange={(evento) => setNivelPercibido(Number(evento.target.value))} className={cn(claseCampo, 'w-24')}>
          {NIVELES_PERCIBIDOS.map((nivel) => (
            <option key={nivel} value={nivel}>
              {nivel}
            </option>
          ))}
        </select>
      </div>
      <label className="flex min-h-11 items-center gap-3 text-tinta">
        <input type="checkbox" checked={enRoadmap} onChange={(evento) => setEnRoadmap(evento.target.checked)} className="size-5" />
        Está en mi roadmap
      </label>
      {error && (
        <p role="alert" className="text-[13px] text-accion">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={enviar} disabled={crear.isPending} className={claseBotonPrincipal}>
          Crear habilidad
        </button>
        <button type="button" onClick={alTerminar} className={claseBotonSecundario}>
          Cancelar
        </button>
      </div>
    </fieldset>
  );
}

function Conexiones({ userId, habilidades, relaciones }: { readonly userId: string; readonly habilidades: readonly Habilidad[]; readonly relaciones: readonly Relacion[] }) {
  const [origenId, setOrigenId] = useState('');
  const [destinoId, setDestinoId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const conectar = useConectar(userId);
  const desconectar = useDesconectar(userId);
  const nombreDe = (id: string) => habilidades.find((habilidad) => habilidad.id === id)?.nombre ?? '—';

  const enviar = () => {
    if (origenId === '' || destinoId === '') {
      setError('Elige las dos habilidades');
      return;
    }
    const problema = validarConexion(relaciones, origenId, destinoId);
    if (problema) {
      setError(problema);
      return;
    }
    setError(null);
    conectar.mutate({ origenId, destinoId }, { onSuccess: () => setDestinoId(''), onError: () => setError('No pudimos conectar las habilidades. Inténtalo de nuevo.') });
  };

  return (
    <section aria-labelledby="titulo-conexiones" className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
      <h2 id="titulo-conexiones" className="font-semibold text-tinta">
        Conexiones
      </h2>
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
        <div className="space-y-1">
          <label htmlFor="conexion-origen" className={claseEtiqueta}>
            Primero
          </label>
          <select id="conexion-origen" value={origenId} onChange={(evento) => setOrigenId(evento.target.value)} className={claseCampo}>
            <option value="">Elige</option>
            {habilidades.map((habilidad) => (
              <option key={habilidad.id} value={habilidad.id}>
                {habilidad.nombre}
              </option>
            ))}
          </select>
        </div>
        <ArrowRight aria-hidden="true" className="mb-3 size-5 text-tinta-suave" />
        <div className="space-y-1">
          <label htmlFor="conexion-destino" className={claseEtiqueta}>
            Después
          </label>
          <select id="conexion-destino" value={destinoId} onChange={(evento) => setDestinoId(evento.target.value)} className={claseCampo}>
            <option value="">Elige</option>
            {habilidades.map((habilidad) => (
              <option key={habilidad.id} value={habilidad.id}>
                {habilidad.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-accion">
          {error}
        </p>
      )}
      <button type="button" onClick={enviar} disabled={conectar.isPending} className={cn(claseBotonSecundario, 'w-full')}>
        Conectar
      </button>
      {relaciones.length > 0 && (
        <ul className="space-y-1">
          {relaciones.map((relacion) => (
            <li key={relacion.id} className="flex items-center justify-between gap-2 text-[15px] text-tinta">
              <span>
                {nombreDe(relacion.origenId)} → {nombreDe(relacion.destinoId)}
              </span>
              <button
                type="button"
                onClick={() => desconectar.mutate(relacion.id)}
                aria-label={`Quitar la conexión ${nombreDe(relacion.origenId)} → ${nombreDe(relacion.destinoId)}`}
                className="grid size-11 place-items-center rounded-xl text-tinta-suave"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function TarjetaHabilidad({ userId, habilidad, retencion, minutosDeLaSemana }: { readonly userId: string; readonly habilidad: Habilidad; readonly retencion: Retencion; readonly minutosDeLaSemana: number }) {
  const actualizar = useActualizarHabilidad(userId);
  return (
    <li className="space-y-2 rounded-2xl border border-borde bg-superficie p-4">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className={cn('mt-1.5 size-3 shrink-0 rounded-full', CLASE_DE_RETENCION[retencion.color])} />
        <span className="flex-1">
          <span className="block font-semibold text-tinta">{habilidad.nombre}</span>
          <span className="block text-[14px] text-tinta-suave">
            {describirRetencion(retencion)} · Nivel {habilidad.nivelPercibido}/5 · {minutosDeLaSemana} min esta semana
          </span>
          {!habilidad.enRoadmap && <span className="block text-[13px] text-tinta-suave">Fuera del roadmap</span>}
        </span>
      </div>
      <button type="button" onClick={() => actualizar.mutate({ id: habilidad.id, cambios: { enRoadmap: !habilidad.enRoadmap } })} className="min-h-11 text-[14px] font-medium text-verde dark:text-bien">
        {habilidad.enRoadmap ? 'Sacar del roadmap' : 'Poner en el roadmap'}
      </button>
    </li>
  );
}

/** Mapa de habilidades: lista por niveles en el celular y grafo opcional (HU-66, 67, 68). */
export function PantallaHabilidades({ userId, hoy, retenciones = SIN_RETENCIONES }: Props) {
  const habilidades = useHabilidades(userId);
  const relaciones = useRelaciones(userId);
  const [vista, setVista] = useState<Vista>(VISTAS.LISTA);
  const [creando, setCreando] = useState(false);

  const lista = habilidades.data ?? [];
  const conexiones = relaciones.data ?? [];
  const lunes = lunesDeLaSemana(hoy);
  const semana = tiempoEnRoadmap(
    lista.flatMap((habilidad) => habilidad.sesiones),
    lunes,
    hoy,
  );
  const minutosDe = (habilidad: Habilidad) => tiempoEnRoadmap(habilidad.sesiones, lunes, hoy).minutos;

  return (
    <section aria-labelledby="titulo-habilidades" className="space-y-4">
      <h1 id="titulo-habilidades" className="font-titulo text-[28px] font-bold text-tinta">
        Habilidades
      </h1>
      {(habilidades.isError || relaciones.isError) && (
        <p role="alert" className="text-accion">
          No pudimos cargar tus habilidades. Revisa tu conexión.
        </p>
      )}
      {habilidades.isPending && <p className="text-tinta-suave">Cargando…</p>}
      {habilidades.isSuccess && (
        <p className="rounded-2xl border border-borde bg-superficie p-4 text-tinta">
          {semana.porcentaje === null ? (
            'Aún no registras minutos esta semana.'
          ) : (
            <>
              <span className="font-semibold">{semana.porcentaje} % de tu tiempo dentro del roadmap</span>
              <span className="block text-[14px] text-tinta-suave">
                {semana.minutosEnRoadmap} de {semana.minutos} min esta semana
              </span>
            </>
          )}
        </p>
      )}
      {creando ? (
        <NuevaHabilidad userId={userId} alTerminar={() => setCreando(false)} />
      ) : (
        <button type="button" onClick={() => setCreando(true)} className={`${claseBotonSecundario} flex w-full items-center justify-center gap-2`}>
          <Plus aria-hidden="true" className="size-5" />
          Nueva habilidad
        </button>
      )}
      {lista.length === 0 && habilidades.isSuccess && !creando && <p className="text-tinta-suave">Aún no tienes habilidades. Crea la primera y conéctalas para armar tu mapa.</p>}
      {lista.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-2">
            {[VISTAS.LISTA, VISTAS.GRAFO].map((opcion) => (
              <button
                key={opcion}
                type="button"
                aria-pressed={vista === opcion}
                onClick={() => setVista(opcion)}
                className={cn('min-h-11 rounded-xl border font-semibold', vista === opcion ? 'border-verde bg-verde text-white' : 'border-borde bg-superficie text-tinta')}
              >
                {opcion === VISTAS.LISTA ? 'Lista por niveles' : 'Grafo'}
              </button>
            ))}
          </div>
          {vista === VISTAS.LISTA ? (
            nivelesDelGrafo(lista, conexiones).map((nivel, indice) => (
              <section key={indice} aria-labelledby={`nivel-${indice}`} className="space-y-2">
                <h2 id={`nivel-${indice}`} className="text-[13px] font-semibold tracking-wide text-tinta-suave uppercase">
                  Nivel {indice + 1}
                </h2>
                <ul className="space-y-2">
                  {nivel.map((habilidad) => (
                    <TarjetaHabilidad key={habilidad.id} userId={userId} habilidad={habilidad} retencion={retenciones.get(habilidad.id) ?? SIN_RETENCION} minutosDeLaSemana={minutosDe(habilidad)} />
                  ))}
                </ul>
              </section>
            ))
          ) : (
            <Suspense fallback={<p className="text-tinta-suave">Cargando el grafo…</p>}>
              <GrafoHabilidades habilidades={lista} relaciones={conexiones} retenciones={retenciones} />
            </Suspense>
          )}
          <Conexiones userId={userId} habilidades={lista} relaciones={conexiones} />
        </>
      )}
    </section>
  );
}
