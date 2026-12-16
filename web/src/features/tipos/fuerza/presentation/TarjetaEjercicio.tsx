import { Check, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/shared/ui/cn.ts';
import { MENSAJE_LINEA_BASE, sugerirCarga, validarSerie } from '../domain/calculos.ts';
import type { Ejercicio } from '../domain/ejercicio.ts';
import { compararConPlan, propuestaSinPlan, type Plan } from '../domain/plan.ts';
import type { SesionAnterior } from '../domain/resumen.ts';
import type { SerieRegistrada } from '../domain/sesion.ts';
import { Bloque } from './comunes.tsx';
import { claseCampo, claseEtiqueta, describirSerie, kg } from './estilos.ts';

interface Props {
  readonly ejercicio: Ejercicio;
  readonly anterior: SesionAnterior | null;
  /** Plan vigente escrito o propuesta adoptada hoy. */
  readonly plan: Plan | null;
  readonly series: readonly SerieRegistrada[];
  readonly alAdoptarPropuesta: (plan: Plan) => void;
  readonly alGuardarSerie: (serie: { readonly pesoKg: number; readonly repeticiones: number; readonly rir: number | null }) => void;
  readonly alQuitarSerie: (serieId: string) => void;
}

const leerNumero = (texto: string): number => (texto.trim() === '' ? Number.NaN : Number(texto.replace(',', '.')));

/** Valores con los que se precarga la siguiente serie: la última de hoy, el plan o la anterior. */
function precarga(series: readonly SerieRegistrada[], plan: Plan | null, anterior: SesionAnterior | null) {
  const base = series.at(-1) ?? plan ?? anterior?.series[0] ?? null;
  return { peso: base ? String(base.pesoKg) : '', reps: base ? String(base.repeticiones) : '' };
}

/** Un ejercicio en la sesión: Anterior, Plan de hoy y propuesta (criterios 3, 4, 5, 6, 8, 10). */
export function TarjetaEjercicio({ ejercicio, anterior, plan, series, alAdoptarPropuesta, alGuardarSerie, alQuitarSerie }: Props) {
  const inicial = precarga(series, plan, anterior);
  const [peso, setPeso] = useState(inicial.peso);
  const [reps, setReps] = useState(inicial.reps);
  const [rir, setRir] = useState('');
  const [error, setError] = useState<string | null>(null);

  const rango = { repeticionesMin: ejercicio.repsMin, repeticionesMax: ejercicio.repsMax };
  const primeraVez = !anterior || anterior.series.length === 0;
  const propuesta = primeraVez ? null : propuestaSinPlan(anterior.series, rango, ejercicio.incrementoKg);
  const apoyo = primeraVez ? null : sugerirCarga(anterior.series, ejercicio.incrementoKg);
  const comparacion = plan ? compararConPlan(plan, series) : null;

  const guardar = () => {
    const serie = { pesoKg: leerNumero(peso), repeticiones: leerNumero(reps), rir: rir.trim() === '' ? null : Number(rir) };
    const mensaje = validarSerie(serie);
    if (mensaje) return setError(mensaje);
    setError(null);
    alGuardarSerie(serie);
  };

  return (
    <article aria-label={ejercicio.nombre} className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
      <h2 className="font-titulo text-[20px] font-bold text-tinta">{ejercicio.nombre}</h2>

      {primeraVez ? (
        <Bloque titulo="Primera vez">Esta sesión es tu línea base.</Bloque>
      ) : (
        <div className="grid gap-2">
          <Bloque titulo="Anterior" tenue>
            {anterior.series.map(describirSerie).join(' · ')}
          </Bloque>
          {plan ? (
            <Bloque titulo="Plan de hoy">
              {kg(plan.pesoKg)} kg × {plan.repeticiones}
            </Bloque>
          ) : (
            propuesta && (
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-borde p-3">
                <p className="flex-1 text-[14px] text-tinta-suave">
                  Sin plan. Propuesta: {kg(propuesta.pesoKg)} kg × {propuesta.repeticiones}
                </p>
                <button
                  type="button"
                  onClick={() => alAdoptarPropuesta({ pesoKg: propuesta.pesoKg, repeticiones: propuesta.repeticiones })}
                  className="min-h-11 rounded-xl bg-verde px-3 text-[14px] font-semibold text-white"
                >
                  Usar como plan
                </button>
              </div>
            )
          )}
          {plan && apoyo && (
            <p className="text-[13px] text-tinta-suave">
              Sugerencia de la app: {apoyo.tipo === 'SUBIR_CARGA' ? `sube a ${kg(apoyo.pesoKg)} kg` : apoyo.tipo === 'SUMAR_REPETICION' ? 'suma una repetición' : 'repite la carga'}
            </p>
          )}
        </div>
      )}
      {primeraVez && <p className="sr-only">{MENSAJE_LINEA_BASE}</p>}

      {series.length > 0 && (
        <ol aria-label={`Series de ${ejercicio.nombre}`} className="space-y-1">
          {series.map((serie, indice) => {
            const diferencia = comparacion?.series[indice];
            return (
              <li key={serie.id} className="flex items-center gap-2 rounded-xl bg-fondo px-3 py-1">
                <span className="flex-1 text-tinta">
                  {indice + 1}. {describirSerie(serie)}
                </span>
                {diferencia && (
                  <span className={cn('text-[13px] font-semibold', diferencia.cumplePlan ? 'text-verde dark:text-bien' : 'text-accion')}>
                    {diferencia.diferenciaRepeticiones >= 0 ? '+' : ''}
                    {diferencia.diferenciaRepeticiones} reps
                    {diferencia.diferenciaPesoKg !== 0 && ` · ${diferencia.diferenciaPesoKg > 0 ? '+' : ''}${kg(diferencia.diferenciaPesoKg)} kg`}
                  </span>
                )}
                <button type="button" aria-label={`Quitar serie ${indice + 1}`} onClick={() => alQuitarSerie(serie.id)} className="flex size-11 items-center justify-center text-tinta-suave">
                  <Trash2 aria-hidden="true" className="size-4" />
                </button>
              </li>
            );
          })}
        </ol>
      )}
      {comparacion && series.length > 0 && <p className="text-[14px] text-tinta-suave">{comparacion.porcentajeSeriesQueCumplen} % de las series cumplen el plan</p>}

      <div className="grid grid-cols-[1fr_1fr_0.8fr] gap-2">
        <div className="space-y-1">
          <label htmlFor={`peso-${ejercicio.id}`} className={claseEtiqueta}>
            Peso (kg)
          </label>
          <input id={`peso-${ejercicio.id}`} inputMode="decimal" value={peso} onChange={(evento) => setPeso(evento.target.value)} className={claseCampo} />
        </div>
        <div className="space-y-1">
          <label htmlFor={`reps-${ejercicio.id}`} className={claseEtiqueta}>
            Reps
          </label>
          <input id={`reps-${ejercicio.id}`} inputMode="numeric" value={reps} onChange={(evento) => setReps(evento.target.value)} className={claseCampo} />
        </div>
        <div className="space-y-1">
          <label htmlFor={`rir-${ejercicio.id}`} className={claseEtiqueta}>
            RIR
          </label>
          <input id={`rir-${ejercicio.id}`} inputMode="numeric" value={rir} placeholder="—" onChange={(evento) => setRir(evento.target.value)} className={claseCampo} />
        </div>
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-accion">
          {error}
        </p>
      )}
      <button type="button" onClick={guardar} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-verde font-semibold text-white">
        <Check aria-hidden="true" className="size-5" />
        Guardar serie
      </button>
    </article>
  );
}
