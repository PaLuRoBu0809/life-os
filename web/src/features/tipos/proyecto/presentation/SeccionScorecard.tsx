import { useState } from 'react';
import { cn } from '@/shared/ui/cn.ts';
import { claseBotonPrincipal, claseBotonSecundario, claseCampo, claseEtiqueta } from '../../fuerza/presentation/estilos.ts';
import { useAnotarValor, useArchivarIndicador, useCambiarMeta, useCrearIndicador, useCrearProblema, useIndicadores, useOkr } from '../application/useProyectos.ts';
import type { Proyecto } from '../domain/proyecto.ts';
import {
  COLORES_DE_SEMANA,
  esquemaNuevoIndicador,
  FUENTES_DE_INDICADOR,
  historialDeIndicador,
  MENSAJE_ESTRATEGIA,
  NOMBRE_DE_FUENTE,
  revisaLaEstrategia,
  describirRojo,
  semanaEnRojo,
  sugiereSubirMeta,
  type ColorDeSemana,
  type FuenteDeIndicador,
  type Indicador,
} from '../domain/scorecard.ts';

const CLASE_DE_COLOR: Readonly<Record<ColorDeSemana, string>> = {
  VERDE: 'bg-bien',
  ROJO: 'bg-accion',
  SIN_DATO: 'bg-fondo border border-borde',
};
const NOMBRE_DE_COLOR: Readonly<Record<ColorDeSemana, string>> = { VERDE: 'en verde', ROJO: 'en rojo', SIN_DATO: 'sin dato' };
const numero = (valor: number): string => valor.toLocaleString('es-CO', { maximumFractionDigits: 1 });

function NuevoIndicador({ userId, proyecto, alTerminar }: { readonly userId: string; readonly proyecto: Proyecto; readonly alTerminar: () => void }) {
  const [nombre, setNombre] = useState('');
  const [fuente, setFuente] = useState<FuenteDeIndicador>(FUENTES_DE_INDICADOR.HORAS_PROFUNDAS);
  const [meta, setMeta] = useState('');
  const [direccion, setDireccion] = useState<'MAS' | 'MENOS'>('MAS');
  const [error, setError] = useState<string | null>(null);
  const crear = useCrearIndicador(userId);

  const enviar = () => {
    const resultado = esquemaNuevoIndicador.safeParse({ nombre, fuente, meta: meta === '' ? undefined : Number(meta.replace(',', '.')), direccion });
    if (!resultado.success) {
      setError(resultado.error.issues[0]?.message ?? 'Revisa el indicador');
      return;
    }
    crear.mutate({ proyecto, nuevo: resultado.data }, { onSuccess: alTerminar, onError: () => setError('No pudimos guardar el indicador.') });
  };

  return (
    <fieldset className="space-y-3 rounded-xl border border-borde p-3">
      <legend className="font-medium text-tinta">Nuevo indicador de avance</legend>
      <div className="space-y-1">
        <label htmlFor="indicador-nombre" className={claseEtiqueta}>
          Nombre
        </label>
        <input id="indicador-nombre" value={nombre} onChange={(evento) => setNombre(evento.target.value)} className={claseCampo} />
      </div>
      <div className="space-y-1">
        <label htmlFor="indicador-fuente" className={claseEtiqueta}>
          Cómo se mide
        </label>
        <select id="indicador-fuente" value={fuente} onChange={(evento) => setFuente(evento.target.value as FuenteDeIndicador)} className={claseCampo}>
          {Object.values(FUENTES_DE_INDICADOR).map((opcion) => (
            <option key={opcion} value={opcion}>
              {NOMBRE_DE_FUENTE[opcion]}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label htmlFor="indicador-direccion" className={claseEtiqueta}>
            Verde si es
          </label>
          <select id="indicador-direccion" value={direccion} onChange={(evento) => setDireccion(evento.target.value === 'MENOS' ? 'MENOS' : 'MAS')} className={claseCampo}>
            <option value="MAS">Al menos</option>
            <option value="MENOS">Como mucho</option>
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="indicador-meta" className={claseEtiqueta}>
            Meta semanal
          </label>
          <input id="indicador-meta" type="number" inputMode="decimal" value={meta} onChange={(evento) => setMeta(evento.target.value)} className={claseCampo} />
        </div>
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-accion">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={enviar} disabled={crear.isPending} className={claseBotonPrincipal}>
          Guardar indicador
        </button>
        <button type="button" onClick={alTerminar} className={claseBotonSecundario}>
          Cancelar
        </button>
      </div>
    </fieldset>
  );
}

function FilaIndicador({ userId, indicador, proyecto, hoy }: { readonly userId: string; readonly indicador: Indicador; readonly proyecto: Proyecto; readonly hoy: string }) {
  const historial = historialDeIndicador(indicador, proyecto.registros, hoy);
  const actual = historial.at(-1);
  const anterior = historial.at(-2);
  const [manual, setManual] = useState('');
  const anotar = useAnotarValor(userId);
  const cambiarMeta = useCambiarMeta(userId);
  const archivar = useArchivarIndicador(userId);
  const crearProblema = useCrearProblema(userId);
  const enRojo = semanaEnRojo(historial);
  const signo = indicador.direccion === 'MAS' ? '≥' : '≤';

  return (
    <li aria-label={indicador.nombre} className="space-y-2 rounded-xl border border-borde p-3">
      <div className="flex items-start gap-2">
        <p className="flex-1 font-medium text-tinta">
          {indicador.nombre} {signo} {numero(indicador.meta)}
        </p>
        <p className="text-tinta">
          Esta semana: <span className="font-semibold">{actual?.valor === null || actual === undefined ? '—' : numero(actual.valor)}</span>
        </p>
      </div>
      <ol aria-label="Últimas 13 semanas" className="flex gap-1">
        {historial.map((semana) => (
          <li
            key={semana.semana}
            title={`Semana del ${semana.semana}: ${semana.valor === null ? 'sin dato' : numero(semana.valor)}`}
            aria-label={`Semana del ${semana.semana}: ${semana.valor === null ? 'sin dato' : `${numero(semana.valor)}, ${NOMBRE_DE_COLOR[semana.color]}`}`}
            className={cn('h-6 flex-1 rounded', CLASE_DE_COLOR[semana.color])}
          />
        ))}
      </ol>
      {anterior && <p className="text-[13px] text-tinta-suave">Semana pasada: {anterior.valor === null ? 'sin dato' : `${numero(anterior.valor)} (${NOMBRE_DE_COLOR[anterior.color]})`}</p>}
      {indicador.fuente === FUENTES_DE_INDICADOR.MANUAL && actual && (
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <label htmlFor={`manual-${indicador.id}`} className={claseEtiqueta}>
              Valor de esta semana
            </label>
            <input id={`manual-${indicador.id}`} type="number" inputMode="decimal" value={manual} onChange={(evento) => setManual(evento.target.value)} className={claseCampo} />
          </div>
          <button
            type="button"
            disabled={manual.trim() === '' || anotar.isPending}
            onClick={() => anotar.mutate({ id: indicador.id, semana: actual.semana, valor: Number(manual.replace(',', '.')) }, { onSuccess: () => setManual('') })}
            className={`${claseBotonSecundario} disabled:opacity-50`}
          >
            Anotar
          </button>
        </div>
      )}
      {sugiereSubirMeta(historial) && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-menta p-3">
          <p className="flex-1 text-[14px] text-tinta">8 semanas seguidas en verde: ¿subes la meta?</p>
          <button
            type="button"
            onClick={() => cambiarMeta.mutate({ id: indicador.id, meta: indicador.direccion === 'MAS' ? Math.ceil(indicador.meta * 1.1) || 1 : Math.floor(indicador.meta * 0.9) })}
            className={claseBotonSecundario}
          >
            Subir 10 %
          </button>
        </div>
      )}
      {enRojo && (
        <button
          type="button"
          onClick={() => crearProblema.mutate({ proyectoId: proyecto.id, indicadorId: indicador.id, semana: enRojo, descripcion: describirRojo(indicador.nombre, enRojo) })}
          disabled={crearProblema.isPending || crearProblema.isSuccess}
          className="min-h-11 text-[14px] font-medium text-accion disabled:opacity-50"
        >
          {crearProblema.isSuccess ? 'En la lista de problemas' : 'Pasar a la lista de problemas'}
        </button>
      )}
      <button type="button" onClick={() => archivar.mutate(indicador.id)} className="block min-h-11 text-[13px] text-tinta-suave">
        Archivar indicador
      </button>
    </li>
  );
}

/** Scorecard semanal: indicadores de avance en verde o rojo con 13 semanas (HU-64). */
export function SeccionScorecard({ userId, proyecto, hoy }: { readonly userId: string; readonly proyecto: Proyecto; readonly hoy: string }) {
  const indicadores = useIndicadores(userId);
  const okr = useOkr(userId, proyecto.okrId);
  const [creando, setCreando] = useState(false);
  const delProyecto = indicadores.data?.filter((indicador) => indicador.proyectoId === proyecto.id) ?? [];
  const estrategia = revisaLaEstrategia(
    delProyecto.map((indicador) => historialDeIndicador(indicador, proyecto.registros, hoy)),
    okr.data?.resultados ?? [],
    hoy,
  );

  return (
    <section aria-labelledby="titulo-scorecard" className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
      <h2 id="titulo-scorecard" className="font-semibold text-tinta">
        Scorecard
      </h2>
      {estrategia && (
        <output className="block rounded-xl bg-alerta-fondo p-3 text-[14px] font-medium text-tinta">{MENSAJE_ESTRATEGIA}</output>
      )}
      {delProyecto.length === 0 && !creando && <p className="text-[14px] text-tinta-suave">Define de 3 a 5 indicadores que dependan de ti cada semana (p. ej. horas profundas ≥ 8).</p>}
      <ul className="space-y-2">
        {delProyecto.map((indicador) => (
          <FilaIndicador key={indicador.id} userId={userId} indicador={indicador} proyecto={proyecto} hoy={hoy} />
        ))}
      </ul>
      <p className="flex flex-wrap gap-3 text-[12px] text-tinta-suave">
        <span className="flex items-center gap-1">
          <span aria-hidden="true" className={cn('size-3 rounded', CLASE_DE_COLOR[COLORES_DE_SEMANA.VERDE])} /> Cumple
        </span>
        <span className="flex items-center gap-1">
          <span aria-hidden="true" className={cn('size-3 rounded', CLASE_DE_COLOR[COLORES_DE_SEMANA.ROJO])} /> No cumple
        </span>
        <span className="flex items-center gap-1">
          <span aria-hidden="true" className={cn('size-3 rounded', CLASE_DE_COLOR[COLORES_DE_SEMANA.SIN_DATO])} /> Sin dato
        </span>
      </p>
      {creando ? (
        <NuevoIndicador userId={userId} proyecto={proyecto} alTerminar={() => setCreando(false)} />
      ) : (
        <button type="button" onClick={() => setCreando(true)} className={claseBotonSecundario}>
          Agregar indicador
        </button>
      )}
    </section>
  );
}
