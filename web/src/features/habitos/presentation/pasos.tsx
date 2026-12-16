// Los 6 pasos del asistente (HU-07, HU-17, spec 003). Cada paso recibe el borrador y avisa los cambios.
import { Check } from 'lucide-react';
import { useState } from 'react';
import { FormularioArea, InsigniaDeArea, type Area } from '@/features/areas';
import { EditorDeMetricas, NIVELES_DE_CHECK_IN, registroDeTipos, type ClaveTipo, type Metrica, type NivelCheckIn } from '@/features/tipos';
import { cn } from '@/shared/ui/cn.ts';
import { DIAS_DE_LA_SEMANA, fraseDelPlan, type MetaDeHabito, type ObjetivoResumido } from '../domain/habito.ts';

export interface Borrador {
  readonly tipo: ClaveTipo | null;
  readonly areaId: string | null;
  readonly objetivoId: string | null;
  readonly disparador: string;
  readonly accion: string;
  readonly dias: readonly number[];
  readonly meta: MetaDeHabito | null;
  readonly nivelPorDefecto: NivelCheckIn;
  readonly hora: string;
  /** Solo Personalizado (HU-15). */
  readonly metricas: readonly Metrica[];
}

export interface PropsPaso {
  readonly borrador: Borrador;
  readonly cambiar: (cambios: Partial<Borrador>) => void;
}

const claseTarjeta = 'rounded-2xl border bg-superficie p-4';
const claseEtiqueta = 'block text-[13px] font-medium text-tinta-suave';
const claseCampo = 'min-h-12 w-full rounded-xl border border-borde bg-fondo px-4 text-tinta';

// ───────────── Paso 1: tipo (HU-17) ─────────────
export function PasoTipo({ borrador, cambiar }: PropsPaso) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-tinta-suave">¿Cómo quieres medirlo?</legend>
      {registroDeTipos.listar().map((tipo) => {
        const elegido = borrador.tipo === tipo.clave;
        return (
          <div key={tipo.clave} className={cn(claseTarjeta, elegido ? 'border-verde' : 'border-borde', !tipo.disponible && 'opacity-60')}>
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input
                type="radio"
                name="tipo"
                value={tipo.clave}
                checked={elegido}
                disabled={!tipo.disponible}
                onChange={() =>
                  cambiar({ tipo: tipo.clave, meta: { ...tipo.metaPorDefecto, periodo: 'SEMANAL' } })
                }
                className="size-5 accent-[var(--verde)]"
              />
              <span className="flex-1 font-medium text-tinta">{tipo.nombre}</span>
              {!tipo.disponible && (
                <span className="rounded-full bg-fondo px-2 py-0.5 text-[12px] font-semibold text-tinta-suave">Pronto</span>
              )}
            </label>
            {elegido && (
              <dl className="mt-3 space-y-2 text-[14px]">
                <div>
                  <dt className="font-semibold text-tinta">Qué registras</dt>
                  <dd className="text-tinta-suave">{tipo.queRegistra}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-tinta">Qué calcula</dt>
                  <dd className="text-tinta-suave">{tipo.queCalcula}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-tinta">Tu número principal</dt>
                  <dd className="text-tinta-suave">{tipo.kpiPrincipal}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-tinta">Te preguntará</dt>
                  <dd className="text-tinta-suave">{tipo.preguntas.join(' · ')}</dd>
                </div>
              </dl>
            )}
          </div>
        );
      })}
    </fieldset>
  );
}

// ───────────── Paso 2: área y meta (opcional) ─────────────
interface PropsPasoArea extends PropsPaso {
  readonly userId: string;
  readonly areas: readonly Area[];
  readonly objetivos: readonly ObjetivoResumido[];
}

export function PasoArea({ borrador, cambiar, userId, areas, objetivos }: PropsPasoArea) {
  const [creandoArea, setCreandoArea] = useState(false);
  const objetivosDelArea = objetivos.filter((objetivo) => objetivo.areaId === borrador.areaId);
  const mostrarFormulario = areas.length === 0 || creandoArea;

  return (
    <div className="space-y-6">
      <fieldset className="space-y-2">
        <legend className="mb-2 text-tinta-suave">¿En qué área de tu vida va?</legend>
        {areas.map((area) => (
          <label
            key={area.id}
            className={cn(claseTarjeta, 'flex min-h-11 cursor-pointer items-center gap-3', borrador.areaId === area.id ? 'border-verde' : 'border-borde')}
          >
            <input
              type="radio"
              name="area"
              value={area.id}
              checked={borrador.areaId === area.id}
              onChange={() => cambiar({ areaId: area.id, objetivoId: null })}
              className="size-5 accent-[var(--verde)]"
            />
            <InsigniaDeArea icono={area.icono} color={area.color} tamano="pequeno" />
            <span className="font-medium text-tinta">{area.nombre}</span>
          </label>
        ))}
        {areas.length === 0 && <p className="text-[14px] text-tinta-suave">Aún no tienes áreas: crea la primera aquí.</p>}
        {areas.length > 0 && !creandoArea && (
          <button type="button" onClick={() => setCreandoArea(true)} className="min-h-11 font-semibold text-verde dark:text-bien">
            + Crear otra área
          </button>
        )}
      </fieldset>

      {mostrarFormulario && (
        <FormularioArea
          userId={userId}
          alCrear={(area) => {
            setCreandoArea(false);
            cambiar({ areaId: area.id, objetivoId: null });
          }}
        />
      )}

      {borrador.areaId && (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-tinta-suave">¿Te acerca a alguna meta? (opcional)</legend>
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="radio"
              name="objetivo"
              checked={borrador.objetivoId === null}
              onChange={() => cambiar({ objetivoId: null })}
              className="size-5 accent-[var(--verde)]"
            />
            <span className="text-tinta">Sin meta por ahora</span>
          </label>
          {objetivosDelArea.map((objetivo) => (
            <label key={objetivo.id} className="flex min-h-11 cursor-pointer items-center gap-3">
              <input
                type="radio"
                name="objetivo"
                checked={borrador.objetivoId === objetivo.id}
                onChange={() => cambiar({ objetivoId: objetivo.id })}
                className="size-5 accent-[var(--verde)]"
              />
              <span className="text-tinta">{objetivo.resultado}</span>
            </label>
          ))}
          {objetivosDelArea.length === 0 && (
            <p className="text-[13px] text-tinta-suave">Las metas por niveles llegan pronto; podrás enlazarlas después.</p>
          )}
        </fieldset>
      )}
    </div>
  );
}

// ───────────── Paso 3: plan si-entonces y días ─────────────
export function PasoPlan({ borrador, cambiar }: PropsPaso) {
  const alternarDia = (valor: number) =>
    cambiar({
      dias: borrador.dias.includes(valor) ? borrador.dias.filter((dia) => dia !== valor) : [...borrador.dias, valor],
    });

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <label htmlFor="disparador" className={claseEtiqueta}>
          Si… (lo que pasa justo antes)
        </label>
        <input
          id="disparador"
          value={borrador.disparador}
          onChange={(evento) => cambiar({ disparador: evento.target.value })}
          placeholder="salgo de clase"
          className={claseCampo}
        />
      </div>
      <div className="space-y-1">
        <label htmlFor="accion" className={claseEtiqueta}>
          …entonces (lo que vas a hacer)
        </label>
        <input
          id="accion"
          value={borrador.accion}
          onChange={(evento) => cambiar({ accion: evento.target.value })}
          placeholder="voy al gimnasio"
          className={claseCampo}
        />
      </div>
      <fieldset className="space-y-2">
        <legend className={claseEtiqueta}>¿Qué días?</legend>
        <div className="flex gap-1.5">
          {DIAS_DE_LA_SEMANA.map((dia) => {
            const elegido = borrador.dias.includes(dia.valor);
            return (
              <button
                key={dia.valor}
                type="button"
                aria-label={dia.nombre}
                aria-pressed={elegido}
                onClick={() => alternarDia(dia.valor)}
                className={cn(
                  'flex size-11 items-center justify-center rounded-full border font-semibold',
                  elegido ? 'border-verde bg-verde text-white' : 'border-borde text-tinta-suave',
                )}
              >
                {dia.corto}
              </button>
            );
          })}
        </div>
      </fieldset>
      {borrador.accion.trim() && (
        <p className="rounded-2xl bg-menta p-4 font-medium text-verde dark:text-bien">{fraseDelPlan(borrador)}</p>
      )}
    </div>
  );
}

// ───────────── Paso 4: métrica y meta ─────────────
export function PasoMeta({ borrador, cambiar }: PropsPaso) {
  if (!borrador.tipo || !borrador.meta) return null;
  const tipo = registroDeTipos.obtenerTipo(borrador.tipo);
  const meta = borrador.meta;
  return (
    <div className="space-y-5">
      <div className={cn(claseTarjeta, 'border-borde')}>
        <p className={claseEtiqueta}>Tu número principal</p>
        <p className="font-medium text-tinta">{tipo.kpiPrincipal}</p>
      </div>
      <div className="space-y-1">
        <label htmlFor="meta" className={claseEtiqueta}>
          Meta: {meta.descripcion.toLowerCase()}
        </label>
        <div className="flex items-center gap-3">
          <input
            id="meta"
            type="number"
            inputMode="numeric"
            min={1}
            max={99}
            value={Number.isNaN(meta.valor) ? '' : meta.valor}
            onChange={(evento) => cambiar({ meta: { ...meta, valor: evento.target.valueAsNumber } })}
            className={cn(claseCampo, 'w-24 text-center text-[20px] font-semibold')}
          />
          <span className="text-tinta-suave">{meta.unidad} por semana</span>
        </div>
      </div>
      {borrador.tipo === 'PERSONALIZADO' && <EditorDeMetricas metricas={borrador.metricas} alCambiar={(metricas) => cambiar({ metricas })} />}
    </div>
  );
}

// ───────────── Paso 5: reflexión (ADR 0013) ─────────────
const DESCRIPCION_DE_NIVEL: Readonly<Record<NivelCheckIn, { readonly nombre: string; readonly detalle: string }>> = {
  RAPIDO: { nombre: 'Rápido', detalle: 'Hecho o no, y una nota. Unos segundos.' },
  ESTANDAR: { nombre: 'Estándar', detalle: 'Los datos del tipo, tu energía y qué aprendiste. Menos de 1 minuto.' },
  PROFUNDO: { nombre: 'Profundo', detalle: 'Además, por qué salió así y qué ajustas.' },
};

export function PasoReflexion({ borrador, cambiar }: PropsPaso) {
  const preguntas = borrador.tipo ? registroDeTipos.obtenerTipo(borrador.tipo).preguntas : [];
  return (
    <div className="space-y-5">
      <fieldset className="space-y-2">
        <legend className="mb-2 text-tinta-suave">¿Cómo quieres registrarlo normalmente?</legend>
        {Object.values(NIVELES_DE_CHECK_IN).map((nivel) => (
          <label
            key={nivel}
            htmlFor={`nivel-${nivel}`}
            className={cn(
              claseTarjeta,
              'grid cursor-pointer grid-cols-[auto_1fr] items-center gap-x-3',
              borrador.nivelPorDefecto === nivel ? 'border-verde' : 'border-borde',
            )}
          >
            <input
              id={`nivel-${nivel}`}
              type="radio"
              name="nivel"
              aria-describedby={`nivel-${nivel}-detalle`}
              checked={borrador.nivelPorDefecto === nivel}
              onChange={() => cambiar({ nivelPorDefecto: nivel })}
              className="size-5 accent-[var(--verde)]"
            />
            <span className="font-medium text-tinta">{DESCRIPCION_DE_NIVEL[nivel].nombre}</span>
            <span id={`nivel-${nivel}-detalle`} className="col-start-2 text-[14px] text-tinta-suave">
              {DESCRIPCION_DE_NIVEL[nivel].detalle}
            </span>
          </label>
        ))}
      </fieldset>
      <div className={cn(claseTarjeta, 'border-borde')}>
        <p className={claseEtiqueta}>Al registrar te preguntaremos</p>
        <ul className="mt-1 list-inside list-disc text-tinta">
          {preguntas.map((pregunta) => (
            <li key={pregunta}>{pregunta}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ───────────── Paso 6: recordatorio ─────────────
export function PasoRecordatorio({ borrador, cambiar }: PropsPaso) {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <label htmlFor="hora" className={claseEtiqueta}>
          ¿A qué hora? (opcional)
        </label>
        <input
          id="hora"
          type="time"
          value={borrador.hora}
          onChange={(evento) => cambiar({ hora: evento.target.value })}
          className={cn(claseCampo, 'w-40')}
        />
        <p className="text-[13px] text-tinta-suave">
          Ordena tu día en Hoy. Los avisos al celular llegan en una próxima versión.
        </p>
      </div>
      {borrador.accion.trim() && (
        <div className="flex items-start gap-2 rounded-2xl bg-menta p-4 text-verde dark:text-bien">
          <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <p className="font-medium">{fraseDelPlan(borrador)}</p>
        </div>
      )}
    </div>
  );
}
