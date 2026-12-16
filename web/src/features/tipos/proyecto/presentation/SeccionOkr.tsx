import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { claseBotonPrincipal, claseBotonSecundario, claseCampo, claseEtiqueta } from '../../fuerza/presentation/estilos.ts';
import { useCrearOkr, useGuardarResultado, useOkr } from '../application/useProyectos.ts';
import { actualizarResultado, esquemaNuevoOkr, MAXIMO_DE_RESULTADOS, porcentajeDeOkr, porcentajeDeResultado, type ResultadoClave } from '../domain/okr.ts';
import type { Proyecto } from '../domain/proyecto.ts';

interface BorradorResultado {
  readonly resultado: string;
  readonly inicial: string;
  readonly meta: string;
  readonly unidad: string;
}

const RESULTADO_VACIO: BorradorResultado = { resultado: '', inicial: '0', meta: '', unidad: '' };
const numero = (texto: string): number | undefined => (texto.trim() === '' ? undefined : Number(texto.replace(',', '.')));

function NuevoOkr({ userId, proyecto, hoy, alTerminar }: { readonly userId: string; readonly proyecto: Proyecto; readonly hoy: string; readonly alTerminar: () => void }) {
  const [objetivo, setObjetivo] = useState('');
  const [resultados, setResultados] = useState<readonly BorradorResultado[]>([RESULTADO_VACIO, RESULTADO_VACIO]);
  const [error, setError] = useState<string | null>(null);
  const crear = useCrearOkr(userId);

  const cambiar = (indice: number, cambios: Partial<BorradorResultado>) => setResultados(resultados.map((actual, posicion) => (posicion === indice ? { ...actual, ...cambios } : actual)));

  const enviar = () => {
    const resultado = esquemaNuevoOkr.safeParse({
      objetivo,
      resultados: resultados.map((actual) => ({ resultado: actual.resultado, inicial: numero(actual.inicial), meta: numero(actual.meta), unidad: actual.unidad })),
    });
    if (!resultado.success) {
      setError(resultado.error.issues[0]?.message ?? 'Revisa el OKR');
      return;
    }
    setError(null);
    crear.mutate({ proyecto, nuevo: resultado.data, hoy }, { onSuccess: alTerminar, onError: () => setError('No pudimos guardar el OKR. Inténtalo de nuevo.') });
  };

  return (
    <fieldset className="space-y-3">
      <legend className="font-medium text-tinta">OKR de este trimestre</legend>
      <div className="space-y-1">
        <label htmlFor="okr-objetivo" className={claseEtiqueta}>
          Objetivo (qué quieres lograr)
        </label>
        <input id="okr-objetivo" value={objetivo} onChange={(evento) => setObjetivo(evento.target.value)} className={claseCampo} />
      </div>
      <ol className="space-y-3">
        {resultados.map((actual, indice) => (
          // oxlint-disable-next-line react/no-array-index-key
          <li key={indice} className="space-y-2 rounded-xl border border-borde p-3">
            <div className="flex items-center gap-2">
              <label htmlFor={`kr-${indice}`} className="sr-only">
                Resultado clave {indice + 1}
              </label>
              <input id={`kr-${indice}`} placeholder={`Resultado clave ${indice + 1}`} value={actual.resultado} onChange={(evento) => cambiar(indice, { resultado: evento.target.value })} className={claseCampo} />
              <button
                type="button"
                aria-label={`Quitar resultado clave ${indice + 1}`}
                onClick={() => setResultados(resultados.filter((_, posicion) => posicion !== indice))}
                className="flex size-11 shrink-0 items-center justify-center text-tinta-suave"
              >
                <Trash2 aria-hidden="true" className="size-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor={`kr-${indice}-inicial`} className={claseEtiqueta}>
                  Desde
                </label>
                <input id={`kr-${indice}-inicial`} type="number" inputMode="decimal" value={actual.inicial} onChange={(evento) => cambiar(indice, { inicial: evento.target.value })} className={claseCampo} />
              </div>
              <div>
                <label htmlFor={`kr-${indice}-meta`} className={claseEtiqueta}>
                  Hasta
                </label>
                <input id={`kr-${indice}-meta`} type="number" inputMode="decimal" value={actual.meta} onChange={(evento) => cambiar(indice, { meta: evento.target.value })} className={claseCampo} />
              </div>
              <div>
                <label htmlFor={`kr-${indice}-unidad`} className={claseEtiqueta}>
                  Unidad
                </label>
                <input id={`kr-${indice}-unidad`} value={actual.unidad} onChange={(evento) => cambiar(indice, { unidad: evento.target.value })} className={claseCampo} />
              </div>
            </div>
          </li>
        ))}
      </ol>
      {resultados.length < MAXIMO_DE_RESULTADOS + 1 && (
        <button type="button" onClick={() => setResultados([...resultados, RESULTADO_VACIO])} className={`${claseBotonSecundario} flex items-center gap-2`}>
          <Plus aria-hidden="true" className="size-5" />
          Resultado clave
        </button>
      )}
      {error && (
        <p role="alert" className="text-[13px] text-accion">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={enviar} disabled={crear.isPending} className={claseBotonPrincipal}>
          Guardar OKR
        </button>
        <button type="button" onClick={alTerminar} className={claseBotonSecundario}>
          Cancelar
        </button>
      </div>
    </fieldset>
  );
}

function FilaResultado({ userId, resultado, hoy }: { readonly userId: string; readonly resultado: ResultadoClave; readonly hoy: string }) {
  const [valor, setValor] = useState(String(resultado.medicion.actual));
  const guardar = useGuardarResultado(userId);
  const porcentaje = porcentajeDeResultado(resultado.medicion);
  const { inicial, meta, unidad } = resultado.medicion;
  const nuevo = numero(valor);

  return (
    <li className="space-y-2 rounded-xl border border-borde p-3">
      <div className="flex items-start gap-2">
        <p className="flex-1 text-tinta">{resultado.resultado}</p>
        <p className="font-semibold text-tinta">{porcentaje} %</p>
      </div>
      <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-fondo">
        <div className="h-full rounded-full bg-verde" style={{ width: `${porcentaje}%` }} />
      </div>
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <label htmlFor={`actual-${resultado.id}`} className={claseEtiqueta}>
            Valor actual (de {inicial} a {meta} {unidad})
          </label>
          <input id={`actual-${resultado.id}`} type="number" inputMode="decimal" value={valor} onChange={(evento) => setValor(evento.target.value)} className={claseCampo} />
        </div>
        <button
          type="button"
          disabled={nuevo === undefined || Number.isNaN(nuevo) || nuevo === resultado.medicion.actual || guardar.isPending}
          onClick={() => nuevo !== undefined && guardar.mutate({ id: resultado.id, medicion: actualizarResultado(resultado.medicion, nuevo, hoy) })}
          className={`${claseBotonSecundario} disabled:opacity-50`}
        >
          Actualizar
        </button>
      </div>
    </li>
  );
}

/** OKR trimestral del proyecto con % por resultado clave y del objetivo (HU-63). */
export function SeccionOkr({ userId, proyecto, hoy }: { readonly userId: string; readonly proyecto: Proyecto; readonly hoy: string }) {
  const okr = useOkr(userId, proyecto.okrId);
  const [creando, setCreando] = useState(false);
  const vigente = okr.data && okr.data.periodoFin >= hoy ? okr.data : null;

  return (
    <section aria-labelledby="titulo-okr" className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
      <h2 id="titulo-okr" className="font-semibold text-tinta">
        OKR
      </h2>
      {okr.data && (
        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <p className="flex-1 font-medium text-tinta">{okr.data.objetivo}</p>
            <p className="font-titulo text-[22px] font-bold text-tinta">{porcentajeDeOkr(okr.data.resultados) ?? '—'} %</p>
          </div>
          <p className="text-[13px] text-tinta-suave">
            {okr.data.periodoInicio} a {okr.data.periodoFin}
            {vigente ? '' : ' · trimestre cerrado'}
          </p>
          <ul className="space-y-2">
            {okr.data.resultados.map((resultado) => (
              <FilaResultado key={resultado.id} userId={userId} resultado={resultado} hoy={hoy} />
            ))}
          </ul>
        </div>
      )}
      {creando ? (
        <NuevoOkr userId={userId} proyecto={proyecto} hoy={hoy} alTerminar={() => setCreando(false)} />
      ) : (
        !vigente && (
          <button type="button" onClick={() => setCreando(true)} className={claseBotonSecundario}>
            Definir el OKR de este trimestre
          </button>
        )
      )}
    </section>
  );
}
