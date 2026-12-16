import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAreas } from '@/features/areas';
import { useCheckInsDeRango } from '@/features/check-in';
import { useHabitos } from '@/features/habitos';
import { cn } from '@/shared/ui/cn.ts';
import { useArchivarMeta, useCerrarMetas, useCrearMeta, useMetas } from '../application/useMetas.ts';
import { avanceDeMeta, metasPorCerrar, type CheckInParaMeta } from '../domain/avance.ts';
import {
  esMayor,
  esquemaNuevaMeta,
  HORIZONTES,
  HORIZONTES_DE_MAYOR_A_MENOR,
  NOMBRE_DE_HORIZONTE,
  TIPOS_DE_MEDICION_DE_META,
  validarPadre,
  type Horizonte,
  type Meta,
} from '../domain/meta.ts';
import { claseBotonPrincipal, claseBotonSecundario, claseCampo, claseEtiqueta } from './estilos.ts';

interface Props {
  readonly userId: string;
  readonly hoy: string;
}

const FORMAS_DE_MEDIR = { CONTEO: 'CONTEO', HIJAS: 'HIJAS' } as const;
type FormaDeMedir = (typeof FORMAS_DE_MEDIR)[keyof typeof FORMAS_DE_MEDIR];

function BarraDeAvance({ avance }: { readonly avance: number | null }) {
  return (
    <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-fondo">
      <div className="h-full rounded-full bg-verde" style={{ width: `${avance ?? 0}%` }} />
    </div>
  );
}

const describirAvance = (meta: Meta, avance: number | null): string => {
  if (meta.cerradoEn !== null) return `Cerrada con ${avance ?? 0} %`;
  return avance === null ? 'Aún sin avance' : `${avance} %`;
};

function NuevaMeta({ userId, hoy, metas, alTerminar }: { readonly userId: string; readonly hoy: string; readonly metas: readonly Meta[]; readonly alTerminar: () => void }) {
  const areas = useAreas(userId);
  const habitos = useHabitos(userId);
  const crear = useCrearMeta(userId);
  const [resultado, setResultado] = useState('');
  const [areaId, setAreaId] = useState('');
  const [horizonte, setHorizonte] = useState<Horizonte>(HORIZONTES.SEMANAL);
  const [padreId, setPadreId] = useState('');
  const [forma, setForma] = useState<FormaDeMedir | ''>('');
  const [habitoId, setHabitoId] = useState('');
  const [veces, setVeces] = useState('');
  const [error, setError] = useState<string | null>(null);
  const area = areaId || areas.data?.[0]?.id || '';
  const posiblesPadres = metas.filter((meta) => meta.cerradoEn === null && esMayor(meta.horizonte, horizonte));

  const enviar = () => {
    const padre = metas.find((meta) => meta.id === padreId);
    const errorDePadre = padre ? validarPadre(padre.horizonte, horizonte) : null;
    if (errorDePadre) {
      setError(errorDePadre);
      return;
    }
    const medicion =
      forma === FORMAS_DE_MEDIR.CONTEO
        ? { tipo: TIPOS_DE_MEDICION_DE_META.CONTEO_CHECK_INS, habitoId, meta: veces.trim() === '' ? undefined : Number(veces) }
        : forma === FORMAS_DE_MEDIR.HIJAS
          ? { tipo: TIPOS_DE_MEDICION_DE_META.PROMEDIO_DE_HIJAS }
          : undefined;
    const validada = esquemaNuevaMeta.safeParse({ resultado, areaId: area, horizonte, padreId: padreId || null, medicion });
    if (!validada.success) {
      setError(validada.error.issues[0]?.message ?? 'Revisa la meta');
      return;
    }
    setError(null);
    crear.mutate(
      { nueva: validada.data, hoy },
      { onSuccess: alTerminar, onError: () => setError('No pudimos guardar la meta. Revisa el enlace con la meta padre e inténtalo de nuevo.') },
    );
  };

  return (
    <fieldset className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
      <legend className="sr-only">Nueva meta</legend>
      <div className="space-y-1">
        <label htmlFor="meta-resultado" className={claseEtiqueta}>
          Meta
        </label>
        <input id="meta-resultado" value={resultado} onChange={(evento) => setResultado(evento.target.value)} placeholder="4 sesiones de gimnasio" className={claseCampo} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label htmlFor="meta-horizonte" className={claseEtiqueta}>
            Horizonte
          </label>
          <select id="meta-horizonte" value={horizonte} onChange={(evento) => setHorizonte(evento.target.value as Horizonte)} className={claseCampo}>
            {HORIZONTES_DE_MAYOR_A_MENOR.map((opcion) => (
              <option key={opcion} value={opcion}>
                {NOMBRE_DE_HORIZONTE[opcion]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="meta-area" className={claseEtiqueta}>
            Área
          </label>
          <select id="meta-area" value={area} onChange={(evento) => setAreaId(evento.target.value)} className={claseCampo}>
            {areas.data?.map((actual) => (
              <option key={actual.id} value={actual.id}>
                {actual.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="space-y-1">
        <label htmlFor="meta-padre" className={claseEtiqueta}>
          Sirve a (meta de nivel mayor)
        </label>
        <select id="meta-padre" value={padreId} onChange={(evento) => setPadreId(evento.target.value)} className={claseCampo}>
          <option value="">Ninguna</option>
          {posiblesPadres.map((meta) => (
            <option key={meta.id} value={meta.id}>
              {NOMBRE_DE_HORIZONTE[meta.horizonte]}: {meta.resultado}
            </option>
          ))}
        </select>
      </div>
      <fieldset className="space-y-2">
        <legend className={claseEtiqueta}>¿Cómo se mide?</legend>
        <div className="grid grid-cols-2 gap-2">
          {[FORMAS_DE_MEDIR.CONTEO, FORMAS_DE_MEDIR.HIJAS].map((opcion) => (
            <button
              key={opcion}
              type="button"
              aria-pressed={forma === opcion}
              onClick={() => setForma(opcion)}
              className={cn('min-h-11 rounded-xl border px-2 text-[14px] font-semibold', forma === opcion ? 'border-verde bg-verde text-white' : 'border-borde bg-superficie text-tinta')}
            >
              {opcion === FORMAS_DE_MEDIR.CONTEO ? 'Contar un hábito' : 'Promedio de sus metas hijas'}
            </button>
          ))}
        </div>
      </fieldset>
      {forma === FORMAS_DE_MEDIR.CONTEO && (
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <div className="space-y-1">
            <label htmlFor="meta-habito" className={claseEtiqueta}>
              Hábito
            </label>
            <select id="meta-habito" value={habitoId} onChange={(evento) => setHabitoId(evento.target.value)} className={claseCampo}>
              <option value="">Elige</option>
              {habitos.data?.map((habito) => (
                <option key={habito.id} value={habito.id}>
                  {habito.accion}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="meta-veces" className={claseEtiqueta}>
              Veces
            </label>
            <input id="meta-veces" type="number" inputMode="numeric" value={veces} onChange={(evento) => setVeces(evento.target.value)} className={cn(claseCampo, 'w-24')} />
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="text-[13px] text-accion">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={enviar} disabled={crear.isPending} className={claseBotonPrincipal}>
          Crear meta
        </button>
        <button type="button" onClick={alTerminar} className={claseBotonSecundario}>
          Cancelar
        </button>
      </div>
    </fieldset>
  );
}

/** Metas por niveles: dos niveles a la vez (la meta y sus hijas) con avance automático (HU-71, 72; ADR 0017). */
export function PantallaMetas({ userId, hoy }: Props) {
  const metas = useMetas(userId);
  const lista = metas.data ?? [];
  const desde = lista.reduce((menor, meta) => (meta.cerradoEn === null && meta.inicio < menor ? meta.inicio : menor), hoy);
  const checkIns = useCheckInsDeRango(userId, desde, hoy);
  const areas = useAreas(userId);
  const cerrar = useCerrarMetas(userId);
  const archivar = useArchivarMeta(userId);
  const [horizonte, setHorizonte] = useState<Horizonte>(HORIZONTES.MENSUAL);
  const [creando, setCreando] = useState(false);

  const paraMeta: readonly CheckInParaMeta[] = (checkIns.data ?? []).map((checkIn) => ({ habitoId: checkIn.habitoId, fecha: checkIn.fecha, estado: checkIn.estado }));
  const porCerrar = metas.isSuccess && checkIns.isSuccess ? metasPorCerrar(lista, paraMeta, hoy) : [];
  const idsPorCerrar = porCerrar.map((meta) => meta.id).join(',');

  useEffect(() => {
    if (porCerrar.length === 0 || cerrar.isPending) return;
    cerrar.mutate(porCerrar);
    // Cierra cada tanda una sola vez (HU-72); `porCerrar` cambia de referencia en cada render.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [idsPorCerrar]);

  const delNivel = lista.filter((meta) => meta.horizonte === horizonte);
  const nombreDeArea = (areaId: string) => areas.data?.find((area) => area.id === areaId)?.nombre ?? '';
  const avance = (meta: Meta) => avanceDeMeta(meta, lista, paraMeta);

  return (
    <section aria-labelledby="titulo-metas" className="space-y-4">
      <h1 id="titulo-metas" className="font-titulo text-[28px] font-bold text-tinta">
        Metas
      </h1>
      <fieldset className="flex gap-1 overflow-x-auto">
        <legend className="sr-only">Horizonte</legend>
        {HORIZONTES_DE_MAYOR_A_MENOR.map((opcion) => (
          <button
            key={opcion}
            type="button"
            aria-pressed={horizonte === opcion}
            onClick={() => setHorizonte(opcion)}
            className={cn('min-h-11 shrink-0 rounded-xl border px-3 text-[14px] font-semibold', horizonte === opcion ? 'border-verde bg-verde text-white' : 'border-borde bg-superficie text-tinta')}
          >
            {NOMBRE_DE_HORIZONTE[opcion]}
          </button>
        ))}
      </fieldset>
      {metas.isPending && <p className="text-tinta-suave">Cargando…</p>}
      {metas.isError && (
        <p role="alert" className="text-accion">
          No pudimos cargar tus metas. Revisa tu conexión.
        </p>
      )}
      {creando ? (
        <NuevaMeta userId={userId} hoy={hoy} metas={lista} alTerminar={() => setCreando(false)} />
      ) : (
        <button type="button" onClick={() => setCreando(true)} className={`${claseBotonSecundario} flex w-full items-center justify-center gap-2`}>
          <Plus aria-hidden="true" className="size-5" />
          Nueva meta
        </button>
      )}
      {metas.isSuccess && delNivel.length === 0 && <p className="text-tinta-suave">No tienes metas {NOMBRE_DE_HORIZONTE[horizonte].toLowerCase()}s todavía.</p>}
      <ul className="space-y-2">
        {delNivel.map((meta) => {
          const propio = avance(meta);
          const hijas = lista.filter((otra) => otra.padreId === meta.id);
          return (
            <li key={meta.id} aria-label={meta.resultado} className="space-y-2 rounded-2xl border border-borde bg-superficie p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-tinta">{meta.resultado}</p>
                <p className="shrink-0 font-semibold text-tinta">{describirAvance(meta, propio)}</p>
              </div>
              <BarraDeAvance avance={propio} />
              <p className="text-[13px] text-tinta-suave">
                {nombreDeArea(meta.areaId)} · del {meta.inicio} al {meta.fin}
              </p>
              {hijas.length > 0 && (
                <ul aria-label={`Metas de ${meta.resultado}`} className="space-y-1 border-l-2 border-borde pl-3">
                  {hijas.map((hija) => (
                    <li key={hija.id} className="flex justify-between gap-2 text-[14px] text-tinta">
                      <span>
                        {NOMBRE_DE_HORIZONTE[hija.horizonte]}: {hija.resultado}
                      </span>
                      <span className="shrink-0">{describirAvance(hija, avance(hija))}</span>
                    </li>
                  ))}
                </ul>
              )}
              <button type="button" onClick={() => archivar.mutate(meta.id)} className="min-h-11 text-[14px] font-medium text-tinta-suave">
                Archivar
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
