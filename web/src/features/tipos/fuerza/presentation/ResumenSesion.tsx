import { useState } from 'react';
import { cn } from '@/shared/ui/cn.ts';
import { MENSAJE_LINEA_BASE } from '../domain/calculos.ts';
import type { Ejercicio } from '../domain/ejercicio.ts';
import { NOMBRE_DE_PROPUESTA, proponerPlan, propuestaSinPlan, validarPlan, type Plan, type Propuesta } from '../domain/plan.ts';
import { formatearDelta, resumirEjercicio, type SesionAnterior } from '../domain/resumen.ts';
import type { CierreDeSesion, SerieRegistrada } from '../domain/sesion.ts';
import { Escala } from './comunes.tsx';
import { claseBotonPrincipal, claseCampo, claseEtiqueta, kg } from './estilos.ts';

export interface EjercicioDelResumen {
  readonly ejercicio: Ejercicio;
  readonly series: readonly SerieRegistrada[];
  readonly anterior: SesionAnterior | null;
  /** Plan con el que se entrenó hoy (escrito o adoptado). */
  readonly plan: Plan | null;
  /** Id del plan vigente usado, si lo había. */
  readonly planVigenteId: string | null;
}

interface Props {
  readonly ejercicios: readonly EjercicioDelResumen[];
  readonly fecha: string;
  readonly guardando: boolean;
  readonly mensajeDeError: string | null;
  readonly alGuardar: (cierre: CierreDeSesion) => void;
  readonly alVolver: () => void;
}

type Decision = { readonly tipo: 'NINGUNO' } | { readonly tipo: 'PROPUESTA' } | { readonly tipo: 'PROPIO'; readonly peso: string; readonly reps: string };

const propuestaDe = (item: EjercicioDelResumen): Propuesta | null => {
  const rango = { repeticionesMin: item.ejercicio.repsMin, repeticionesMax: item.ejercicio.repsMax };
  if (item.plan) return proponerPlan(item.plan, rango, item.ejercicio.incrementoKg, item.series);
  return propuestaSinPlan(item.series, rango, item.ejercicio.incrementoKg);
};

function Cambio({ etiqueta, valor, delta }: { readonly etiqueta: string; readonly valor: string; readonly delta: number | null }) {
  return (
    <div>
      <dt className="text-[12px] text-tinta-suave">{etiqueta}</dt>
      <dd className="font-semibold text-tinta">
        {valor}
        {delta !== null && <span className={cn('ml-1 text-[13px]', delta >= 0 ? 'text-verde dark:text-bien' : 'text-accion')}>{formatearDelta(delta)}</span>}
      </dd>
    </div>
  );
}

/** Resumen al cerrar (HU-50) y plan de la próxima sesión (HU-58; criterios 11–15). */
export function ResumenSesion({ ejercicios, fecha, guardando, mensajeDeError, alGuardar, alVolver }: Props) {
  const conSeries = ejercicios.filter((item) => item.series.length > 0);
  const [energia, setEnergia] = useState<number | null>(null);
  const [esfuerzo, setEsfuerzo] = useState<number | null>(null);
  const [nota, setNota] = useState('');
  const [decisiones, setDecisiones] = useState<Readonly<Record<string, Decision>>>({});
  const [error, setError] = useState<string | null>(null);

  const decidir = (ejercicioId: string, decision: Decision) => {
    setError(null);
    setDecisiones({ ...decisiones, [ejercicioId]: decision });
  };

  const guardar = () => {
    const planesConfirmados: Record<string, CierreDeSesion['planesConfirmados'][string]> = {};
    for (const item of conSeries) {
      const decision = decisiones[item.ejercicio.id] ?? { tipo: 'NINGUNO' };
      const propuesta = propuestaDe(item);
      if (decision.tipo === 'PROPUESTA' && propuesta) {
        planesConfirmados[item.ejercicio.id] = { pesoKg: propuesta.pesoKg, repeticiones: propuesta.repeticiones, origen: 'PROPUESTA_CONFIRMADA' };
      }
      if (decision.tipo === 'PROPIO') {
        const plan = { pesoKg: Number(decision.peso.replace(',', '.')), repeticiones: Number(decision.reps) };
        const mensaje = validarPlan(plan);
        if (mensaje) return setError(`${item.ejercicio.nombre}: ${mensaje}`);
        planesConfirmados[item.ejercicio.id] = { ...plan, origen: 'USUARIO' };
      }
    }
    alGuardar({
      energia,
      esfuerzo,
      nota,
      planesConfirmados,
      planesUsados: conSeries.flatMap((item) => (item.planVigenteId ? [item.planVigenteId] : [])),
    });
  };

  return (
    <section aria-labelledby="titulo-resumen" className="space-y-5">
      <h1 id="titulo-resumen" className="font-titulo text-[26px] font-bold text-tinta">
        Resumen de la sesión
      </h1>
      {conSeries.length === 0 && <p className="text-tinta-suave">No registraste series. Vuelve y registra al menos una.</p>}
      {conSeries.map((item) => {
        const resumen = resumirEjercicio(item.series, item.anterior, fecha);
        const propuesta = propuestaDe(item);
        const decision = decisiones[item.ejercicio.id] ?? { tipo: 'NINGUNO' };
        return (
          <article key={item.ejercicio.id} aria-label={`Resumen de ${item.ejercicio.nombre}`} className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
            <h2 className="font-semibold text-tinta">{item.ejercicio.nombre}</h2>
            {resumen.lineaBase && <p className="text-[14px] text-tinta-suave">{MENSAJE_LINEA_BASE}</p>}
            <dl className="grid grid-cols-3 gap-2">
              <Cambio etiqueta="1RM estimado" valor={`${kg(resumen.unoRmKg)} kg`} delta={resumen.unoRmDeltaPct} />
              <Cambio etiqueta="Volumen" valor={`${kg(resumen.volumenKg)} kg`} delta={resumen.volumenDeltaPct} />
              {resumen.diasDesdeAnterior !== null && <Cambio etiqueta="Desde la anterior" valor={`${resumen.diasDesdeAnterior} días`} delta={null} />}
            </dl>

            <fieldset className="space-y-2">
              <legend className={claseEtiqueta}>Plan de la próxima sesión</legend>
              {propuesta && (
                <p className="text-[14px] text-tinta">
                  {NOMBRE_DE_PROPUESTA[propuesta.tipo]}: {kg(propuesta.pesoKg)} kg × {propuesta.repeticiones}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {propuesta && (
                  <button
                    type="button"
                    aria-pressed={decision.tipo === 'PROPUESTA'}
                    onClick={() => decidir(item.ejercicio.id, { tipo: 'PROPUESTA' })}
                    className={cn('min-h-11 rounded-full border px-4 font-medium', decision.tipo === 'PROPUESTA' ? 'border-verde bg-verde text-white' : 'border-borde text-tinta')}
                  >
                    Confirmar
                  </button>
                )}
                <button
                  type="button"
                  aria-pressed={decision.tipo === 'PROPIO'}
                  onClick={() =>
                    decidir(item.ejercicio.id, {
                      tipo: 'PROPIO',
                      peso: propuesta ? String(propuesta.pesoKg) : '',
                      reps: propuesta ? String(propuesta.repeticiones) : '',
                    })
                  }
                  className={cn('min-h-11 rounded-full border px-4 font-medium', decision.tipo === 'PROPIO' ? 'border-verde bg-verde text-white' : 'border-borde text-tinta')}
                >
                  Escribir otro
                </button>
                <button
                  type="button"
                  aria-pressed={decision.tipo === 'NINGUNO'}
                  onClick={() => decidir(item.ejercicio.id, { tipo: 'NINGUNO' })}
                  className={cn('min-h-11 rounded-full border px-4 font-medium', decision.tipo === 'NINGUNO' ? 'border-verde bg-verde text-white' : 'border-borde text-tinta')}
                >
                  Sin plan
                </button>
              </div>
              {decision.tipo === 'PROPIO' && (
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label htmlFor={`plan-peso-${item.ejercicio.id}`} className={claseEtiqueta}>
                      Peso del plan (kg)
                    </label>
                    <input
                      id={`plan-peso-${item.ejercicio.id}`}
                      inputMode="decimal"
                      value={decision.peso}
                      onChange={(evento) => decidir(item.ejercicio.id, { ...decision, peso: evento.target.value })}
                      className={claseCampo}
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor={`plan-reps-${item.ejercicio.id}`} className={claseEtiqueta}>
                      Reps del plan
                    </label>
                    <input
                      id={`plan-reps-${item.ejercicio.id}`}
                      inputMode="numeric"
                      value={decision.reps}
                      onChange={(evento) => decidir(item.ejercicio.id, { ...decision, reps: evento.target.value })}
                      className={claseCampo}
                    />
                  </div>
                </div>
              )}
            </fieldset>
          </article>
        );
      })}

      <Escala nombre="Energía" valor={energia} maximo={5} alCambiar={setEnergia} />
      <Escala nombre="Esfuerzo de la sesión (RPE)" valor={esfuerzo} maximo={10} alCambiar={setEsfuerzo} />
      <div className="space-y-1">
        <label htmlFor="nota-sesion" className={claseEtiqueta}>
          Nota de la sesión (una línea)
        </label>
        <input id="nota-sesion" value={nota} maxLength={200} onChange={(evento) => setNota(evento.target.value)} className={claseCampo} />
      </div>

      {(error ?? mensajeDeError) && (
        <p role="alert" className="text-[14px] text-accion">
          {error ?? mensajeDeError}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={alVolver} className="min-h-12 rounded-xl border border-borde px-4 font-medium text-tinta">
          Volver
        </button>
        <button type="button" onClick={guardar} disabled={guardando || conSeries.length === 0} className={claseBotonPrincipal}>
          {guardando ? 'Guardando…' : 'Guardar sesión'}
        </button>
      </div>
    </section>
  );
}
