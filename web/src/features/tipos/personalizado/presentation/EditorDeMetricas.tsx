import { Plus, Star, Trash2 } from 'lucide-react';
import { cn } from '@/shared/ui/cn.ts';
import { DIRECCIONES_DE_KPI, type DireccionKpi } from '../../domain/contrato.ts';
import {
  FORMAS_DE_METRICA,
  MAXIMO_METRICAS,
  NOMBRE_DE_DIRECCION,
  NOMBRE_DE_FORMA,
  NOMBRE_DE_PERIODO,
  PERIODOS_DE_METRICA,
  metricaNueva,
  type FormaDeMetrica,
  type Metrica,
  type PeriodoDeMetrica,
} from '../domain/metrica.ts';

interface Props {
  readonly metricas: readonly Metrica[];
  readonly alCambiar: (metricas: readonly Metrica[]) => void;
}

const claseEtiqueta = 'block text-[13px] font-medium text-tinta-suave';
const claseCampo = 'min-h-11 w-full rounded-xl border border-borde bg-fondo px-3 text-[16px] text-tinta';

const numeroOVacio = (valor: number | null | undefined): string | number => (valor === null || valor === undefined || Number.isNaN(valor) ? '' : valor);
const leerNumero = (texto: string): number | null => (texto.trim() === '' ? null : Number(texto));

/** Paso "Métrica y meta" de Personalizado (HU-15): una o varias métricas, una principal. */
export function EditorDeMetricas({ metricas, alCambiar }: Props) {
  const cambiarMetrica = (id: string, cambios: Partial<Metrica>) =>
    alCambiar(metricas.map((metrica) => (metrica.id === id ? { ...metrica, ...cambios } : metrica)));
  const marcarPrincipal = (id: string) => alCambiar(metricas.map((metrica) => ({ ...metrica, principal: metrica.id === id })));
  const quitar = (id: string) => {
    const restantes = metricas.filter((metrica) => metrica.id !== id);
    const hayPrincipal = restantes.some((metrica) => metrica.principal);
    alCambiar(restantes.map((metrica, indice) => (hayPrincipal || indice > 0 ? metrica : { ...metrica, principal: true })));
  };
  const agregar = () => alCambiar([...metricas, metricaNueva(crypto.randomUUID(), metricas.length === 0)]);

  return (
    <div className="space-y-4">
      <p className="text-tinta-suave">Define qué mides. La métrica principal es la que verás en Hoy.</p>
      {metricas.map((metrica, indice) => (
        <fieldset key={metrica.id} className={cn('space-y-3 rounded-2xl border bg-superficie p-4', metrica.principal ? 'border-verde' : 'border-borde')}>
          <legend className="sr-only">Métrica {indice + 1}</legend>
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-1">
              <label htmlFor={`nombre-${metrica.id}`} className={claseEtiqueta}>
                Nombre
              </label>
              <input
                id={`nombre-${metrica.id}`}
                value={metrica.nombre}
                placeholder="Minutos de meditación"
                onChange={(evento) => cambiarMetrica(metrica.id, { nombre: evento.target.value })}
                className={claseCampo}
              />
            </div>
            <button
              type="button"
              aria-pressed={metrica.principal}
              aria-label={`Marcar ${metrica.nombre || `métrica ${indice + 1}`} como principal`}
              onClick={() => marcarPrincipal(metrica.id)}
              className={cn('flex size-11 items-center justify-center rounded-xl border', metrica.principal ? 'border-verde text-verde' : 'border-borde text-tinta-suave')}
            >
              <Star aria-hidden="true" className={cn('size-5', metrica.principal && 'fill-current')} />
            </button>
            <button
              type="button"
              aria-label={`Quitar ${metrica.nombre || `métrica ${indice + 1}`}`}
              onClick={() => quitar(metrica.id)}
              className="flex size-11 items-center justify-center rounded-xl border border-borde text-tinta-suave"
            >
              <Trash2 aria-hidden="true" className="size-5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label htmlFor={`forma-${metrica.id}`} className={claseEtiqueta}>
                Forma
              </label>
              <select
                id={`forma-${metrica.id}`}
                value={metrica.forma}
                onChange={(evento) => cambiarMetrica(metrica.id, { forma: evento.target.value as FormaDeMetrica })}
                className={claseCampo}
              >
                {FORMAS_DE_METRICA.map((forma) => (
                  <option key={forma} value={forma}>
                    {NOMBRE_DE_FORMA[forma]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor={`unidad-${metrica.id}`} className={claseEtiqueta}>
                Unidad
              </label>
              <input
                id={`unidad-${metrica.id}`}
                value={metrica.unidad}
                placeholder="min, kg, vasos"
                onChange={(evento) => cambiarMetrica(metrica.id, { unidad: evento.target.value })}
                className={claseCampo}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor={`direccion-${metrica.id}`} className={claseEtiqueta}>
                Dirección
              </label>
              <select
                id={`direccion-${metrica.id}`}
                value={metrica.direccion}
                onChange={(evento) => {
                  const direccion = evento.target.value as DireccionKpi;
                  cambiarMetrica(metrica.id, { direccion, rango: direccion === 'RANGO' ? metrica.rango : null });
                }}
                className={claseCampo}
              >
                {Object.values(DIRECCIONES_DE_KPI).map((direccion) => (
                  <option key={direccion} value={direccion}>
                    {NOMBRE_DE_DIRECCION[direccion]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor={`periodo-${metrica.id}`} className={claseEtiqueta}>
                Periodo
              </label>
              <select
                id={`periodo-${metrica.id}`}
                value={metrica.periodo}
                onChange={(evento) => cambiarMetrica(metrica.id, { periodo: evento.target.value as PeriodoDeMetrica })}
                className={claseCampo}
              >
                {PERIODOS_DE_METRICA.map((periodo) => (
                  <option key={periodo} value={periodo}>
                    {NOMBRE_DE_PERIODO[periodo]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {metrica.direccion === 'RANGO' ? (
            <div className="grid grid-cols-2 gap-2">
              {(['Mínimo', 'Máximo'] as const).map((nombre, posicion) => (
                <div key={nombre} className="space-y-1">
                  <label htmlFor={`rango-${posicion}-${metrica.id}`} className={claseEtiqueta}>
                    {nombre}
                  </label>
                  <input
                    id={`rango-${posicion}-${metrica.id}`}
                    type="number"
                    inputMode="decimal"
                    value={numeroOVacio(metrica.rango?.[posicion])}
                    onChange={(evento) => {
                      const valor = leerNumero(evento.target.value) ?? Number.NaN;
                      const [minimo, maximo] = metrica.rango ?? [Number.NaN, Number.NaN];
                      cambiarMetrica(metrica.id, { rango: posicion === 0 ? [valor, maximo] : [minimo, valor] });
                    }}
                    className={claseCampo}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1">
              <label htmlFor={`meta-${metrica.id}`} className={claseEtiqueta}>
                Meta ({NOMBRE_DE_PERIODO[metrica.periodo].toLowerCase()}, opcional)
              </label>
              <input
                id={`meta-${metrica.id}`}
                type="number"
                inputMode="decimal"
                value={numeroOVacio(metrica.meta)}
                onChange={(evento) => cambiarMetrica(metrica.id, { meta: leerNumero(evento.target.value) })}
                className={claseCampo}
              />
            </div>
          )}

          {metrica.forma === 'LISTA' && (
            <div className="space-y-1">
              <label htmlFor={`opciones-${metrica.id}`} className={claseEtiqueta}>
                Opciones, separadas por coma
              </label>
              <input
                id={`opciones-${metrica.id}`}
                defaultValue={metrica.opciones.join(', ')}
                placeholder="Bien, Regular, Mal"
                onChange={(evento) =>
                  cambiarMetrica(metrica.id, {
                    opciones: evento.target.value
                      .split(',')
                      .map((opcion) => opcion.trim())
                      .filter(Boolean),
                  })
                }
                className={claseCampo}
              />
            </div>
          )}
        </fieldset>
      ))}
      {metricas.length < MAXIMO_METRICAS && (
        <button
          type="button"
          onClick={agregar}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-borde font-semibold text-verde dark:text-bien"
        >
          <Plus aria-hidden="true" className="size-5" />
          Agregar métrica
        </button>
      )}
    </div>
  );
}
