import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useAreas } from '@/features/areas';
import { useCrearHabito, useObjetivosAbiertos } from '../application/useHabitos.ts';
import { esquemaMetricas } from '@/features/tipos';
import { esquemaHora, esquemaMeta, esquemaPlan, NIVEL_POR_DEFECTO, type NuevoHabito } from '../domain/habito.ts';
import { PasoArea, PasoMeta, PasoPlan, PasoRecordatorio, PasoReflexion, PasoTipo, type Borrador } from './pasos.tsx';

const TITULOS_DE_PASO = ['Tipo', 'Área y meta', 'Tu plan', 'Métrica y meta', 'Reflexión', 'Recordatorio'] as const;
const ULTIMO_PASO = TITULOS_DE_PASO.length - 1;

const BORRADOR_VACIO: Borrador = {
  tipo: null,
  areaId: null,
  objetivoId: null,
  disparador: '',
  accion: '',
  dias: [],
  meta: null,
  nivelPorDefecto: NIVEL_POR_DEFECTO,
  hora: '',
  metricas: [],
};

const usaMetricas = (borrador: Borrador): boolean => borrador.tipo === 'PERSONALIZADO';

/** Devuelve el mensaje que impide avanzar desde el paso, o null si se puede seguir. */
function validarPaso(paso: number, borrador: Borrador): string | null {
  if (paso === 0) return borrador.tipo ? null : 'Elige cómo quieres medirlo';
  if (paso === 1) return borrador.areaId ? null : 'Elige o crea un área';
  if (paso === 2) return esquemaPlan.safeParse(borrador).error?.issues[0]?.message ?? null;
  if (paso === 3) {
    const meta = esquemaMeta.safeParse(borrador.meta).error?.issues[0]?.message ?? null;
    if (meta || !usaMetricas(borrador)) return meta;
    return esquemaMetricas.safeParse(borrador.metricas).error?.issues[0]?.message ?? null;
  }
  if (paso === 5) return esquemaHora.safeParse(borrador.hora || null).error?.issues[0]?.message ?? null;
  return null;
}

function aNuevoHabito(borrador: Borrador): NuevoHabito | null {
  const plan = esquemaPlan.safeParse(borrador);
  const meta = esquemaMeta.safeParse(borrador.meta);
  if (!borrador.tipo || !borrador.areaId || !plan.success || !meta.success) return null;
  return {
    tipo: borrador.tipo,
    areaId: borrador.areaId,
    objetivoId: borrador.objetivoId,
    ...plan.data,
    meta: meta.data,
    nivelPorDefecto: borrador.nivelPorDefecto,
    hora: borrador.hora || null,
    metricas: usaMetricas(borrador) ? borrador.metricas : [],
  };
}

interface Props {
  readonly userId: string;
  readonly areaInicial?: string | null;
  readonly alTerminar: () => void;
  readonly alCancelar: () => void;
}

/** "Nuevo hábito" en 6 pasos (HU-07, spec 003). Lo escrito se conserva al ir y volver entre pasos. */
export function AsistenteHabito({ userId, areaInicial = null, alTerminar, alCancelar }: Props) {
  const [paso, setPaso] = useState(0);
  const [borrador, setBorrador] = useState<Borrador>({ ...BORRADOR_VACIO, areaId: areaInicial });
  const [error, setError] = useState<string | null>(null);
  const areas = useAreas(userId);
  const objetivos = useObjetivosAbiertos(userId);
  const crear = useCrearHabito(userId);

  const cambiar = (cambios: Partial<Borrador>) => {
    setError(null);
    setBorrador((anterior) => ({ ...anterior, ...cambios }));
  };

  const avanzar = () => {
    const mensaje = validarPaso(paso, borrador);
    if (mensaje) return setError(mensaje);
    if (paso < ULTIMO_PASO) return setPaso(paso + 1);
    const nuevo = aNuevoHabito(borrador);
    if (!nuevo) return setError('Revisa los pasos anteriores');
    crear.mutate(nuevo, { onSuccess: alTerminar });
  };

  const retroceder = () => {
    setError(null);
    if (paso === 0) return alCancelar();
    setPaso(paso - 1);
  };

  const propsPaso = { borrador, cambiar };

  return (
    <section aria-labelledby="titulo-asistente" className="space-y-6">
      <header className="space-y-3">
        <button
          type="button"
          onClick={retroceder}
          className="-ml-2 flex min-h-11 items-center gap-1 px-2 text-tinta-suave"
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
          {paso === 0 ? 'Cancelar' : 'Atrás'}
        </button>
        <h1 id="titulo-asistente" className="font-titulo text-[28px] font-bold text-tinta">
          Nuevo hábito
        </h1>
        <p className="text-[14px] text-tinta-suave" aria-live="polite">
          Paso {paso + 1} de {TITULOS_DE_PASO.length} · {TITULOS_DE_PASO[paso]}
        </p>
        <div className="flex gap-1" aria-hidden="true">
          {TITULOS_DE_PASO.map((titulo, indice) => (
            <span key={titulo} className={`h-1 flex-1 rounded-full ${indice <= paso ? 'bg-verde dark:bg-bien' : 'bg-borde'}`} />
          ))}
        </div>
      </header>

      {paso === 0 && <PasoTipo {...propsPaso} />}
      {paso === 1 && (
        <PasoArea {...propsPaso} userId={userId} areas={areas.data ?? []} objetivos={objetivos.data ?? []} />
      )}
      {paso === 2 && <PasoPlan {...propsPaso} />}
      {paso === 3 && <PasoMeta {...propsPaso} />}
      {paso === 4 && <PasoReflexion {...propsPaso} />}
      {paso === 5 && <PasoRecordatorio {...propsPaso} />}

      {error && (
        <p role="alert" className="text-[14px] text-accion">
          {error}
        </p>
      )}
      {crear.isError && (
        <p role="alert" className="text-[14px] text-accion">
          No pudimos guardar. Inténtalo de nuevo.
        </p>
      )}

      <button
        type="button"
        onClick={avanzar}
        disabled={crear.isPending}
        className="min-h-12 w-full rounded-xl bg-verde px-5 font-semibold text-white disabled:opacity-50"
      >
        {paso < ULTIMO_PASO ? 'Siguiente' : crear.isPending ? 'Guardando…' : 'Guardar hábito'}
      </button>
    </section>
  );
}
