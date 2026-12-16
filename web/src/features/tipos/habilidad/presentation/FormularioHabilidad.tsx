import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/shared/ui/cn.ts';
import { claseCampo, claseEtiqueta } from '../../fuerza/presentation/estilos.ts';
import type { PropsFormularioDelTipo } from '../../presentation/formularios.ts';
import { useHabilidades } from '../application/useHabilidades.ts';
import type { Habilidad } from '../domain/habilidad.ts';
import { esquemaDatosHabilidad, FUENTES_DE_APRENDIZAJE, FUNCIONA, NOMBRE_DE_FUENTE, type FuenteDeAprendizaje, type Funciona } from '../domain/tipo.ts';

interface Borrador {
  readonly habilidadId: string;
  readonly aprendido: string;
  readonly fuente: FuenteDeAprendizaje | '';
  readonly esRepaso: boolean;
  readonly funciona: Funciona | undefined;
  readonly minutos: string;
  readonly dificultad: number | undefined;
}

const NOMBRE_DE_FUNCIONA: Readonly<Record<Funciona, string>> = { SI: 'Sí', PARCIAL: 'Más o menos', NO: 'No' };
const DIFICULTADES = [1, 2, 3, 4, 5] as const;

function inicial(datos: unknown, habilidades: readonly Habilidad[]): Borrador {
  const previos = esquemaDatosHabilidad.safeParse(datos).data;
  if (previos) {
    return {
      habilidadId: previos.habilidadId,
      aprendido: previos.aprendido ?? '',
      fuente: previos.fuente ?? '',
      esRepaso: previos.esRepaso,
      funciona: previos.funciona,
      minutos: String(previos.minutos),
      dificultad: previos.dificultad,
    };
  }
  return { habilidadId: habilidades.find((habilidad) => habilidad.enRoadmap)?.id ?? habilidades[0]?.id ?? '', aprendido: '', fuente: '', esRepaso: false, funciona: undefined, minutos: '', dificultad: undefined };
}

function validar(borrador: Borrador, habilidades: readonly Habilidad[]): { readonly datos: unknown; readonly error: string | null } {
  const elegida = habilidades.find((habilidad) => habilidad.id === borrador.habilidadId);
  const candidato = Object.fromEntries(
    Object.entries({
      habilidadId: borrador.habilidadId || undefined,
      aprendido: borrador.aprendido.trim() === '' ? undefined : borrador.aprendido.trim(),
      fuente: borrador.fuente === '' ? undefined : borrador.fuente,
      esRepaso: borrador.esRepaso,
      funciona: borrador.funciona,
      minutos: borrador.minutos.trim() === '' ? undefined : Number(borrador.minutos),
      dificultad: borrador.dificultad,
      enRoadmap: elegida?.enRoadmap,
    }).filter(([, valor]) => valor !== undefined),
  );
  const resultado = esquemaDatosHabilidad.safeParse(candidato);
  return resultado.success ? { datos: resultado.data, error: null } : { datos: candidato, error: resultado.error.issues[0]?.message ?? 'Revisa el registro' };
}

function Campo({ id, etiqueta, children }: { readonly id: string; readonly etiqueta: string; readonly children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className={claseEtiqueta}>
        {etiqueta}
      </label>
      {children}
    </div>
  );
}

const claseOpcion = (activa: boolean) => cn('min-h-11 rounded-xl border font-semibold', activa ? 'border-verde bg-verde text-white' : 'border-borde bg-superficie text-tinta');

function Campos({ datos, alCambiar, habilidades }: PropsFormularioDelTipo & { readonly habilidades: readonly Habilidad[] }) {
  const [borrador, setBorrador] = useState<Borrador>(() => inicial(datos, habilidades));

  useEffect(() => {
    const { datos: iniciales, error } = validar(borrador, habilidades);
    alCambiar(iniciales, error);
    // Solo al montar; los cambios siguientes avisan desde `cambiar`.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cambiar = (cambios: Partial<Borrador>) => {
    const siguiente = { ...borrador, ...cambios };
    setBorrador(siguiente);
    const { datos: nuevos, error } = validar(siguiente, habilidades);
    alCambiar(nuevos, error);
  };
  const elegida = habilidades.find((habilidad) => habilidad.id === borrador.habilidadId);

  return (
    <div className="space-y-4">
      <Campo id="habilidad-elegida" etiqueta="Habilidad">
        <select id="habilidad-elegida" value={borrador.habilidadId} onChange={(evento) => cambiar({ habilidadId: evento.target.value })} className={claseCampo}>
          <option value="">Elige una habilidad</option>
          {habilidades.map((habilidad) => (
            <option key={habilidad.id} value={habilidad.id}>
              {habilidad.enRoadmap ? habilidad.nombre : `${habilidad.nombre} (fuera del roadmap)`}
            </option>
          ))}
        </select>
      </Campo>
      {elegida && !elegida.enRoadmap && <p className="text-[13px] text-tinta-suave">Este registro contará como desvío del roadmap. Puedes guardarlo igual.</p>}
      <Campo id="habilidad-aprendido" etiqueta="¿Qué aprendiste?">
        <textarea id="habilidad-aprendido" value={borrador.aprendido} onChange={(evento) => cambiar({ aprendido: evento.target.value })} className={cn(claseCampo, 'min-h-16 py-2')} />
      </Campo>
      <Campo id="habilidad-fuente" etiqueta="Fuente">
        <select id="habilidad-fuente" value={borrador.fuente} onChange={(evento) => cambiar({ fuente: evento.target.value as FuenteDeAprendizaje | '' })} className={claseCampo}>
          <option value="">Sin indicar</option>
          {Object.values(FUENTES_DE_APRENDIZAJE).map((fuente) => (
            <option key={fuente} value={fuente}>
              {NOMBRE_DE_FUENTE[fuente]}
            </option>
          ))}
        </select>
      </Campo>
      <fieldset className="space-y-2">
        <legend className={claseEtiqueta}>¿Es nuevo o repaso?</legend>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" aria-pressed={!borrador.esRepaso} onClick={() => cambiar({ esRepaso: false })} className={claseOpcion(!borrador.esRepaso)}>
            Nuevo
          </button>
          <button type="button" aria-pressed={borrador.esRepaso} onClick={() => cambiar({ esRepaso: true })} className={claseOpcion(borrador.esRepaso)}>
            Repaso
          </button>
        </div>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className={claseEtiqueta}>¿Te está funcionando?</legend>
        <div className="grid grid-cols-3 gap-2">
          {Object.values(FUNCIONA).map((opcion) => (
            <button
              key={opcion}
              type="button"
              aria-pressed={borrador.funciona === opcion}
              onClick={() => cambiar({ funciona: borrador.funciona === opcion ? undefined : opcion })}
              className={claseOpcion(borrador.funciona === opcion)}
            >
              {NOMBRE_DE_FUNCIONA[opcion]}
            </button>
          ))}
        </div>
      </fieldset>
      <Campo id="habilidad-minutos" etiqueta="Minutos deliberados">
        <input
          id="habilidad-minutos"
          type="number"
          inputMode="numeric"
          value={borrador.minutos}
          onChange={(evento) => cambiar({ minutos: evento.target.value })}
          className={cn(claseCampo, 'w-32')}
        />
      </Campo>
      <fieldset className="space-y-2">
        <legend className={claseEtiqueta}>Dificultad (1 fácil, 5 muy difícil)</legend>
        <div className="grid grid-cols-5 gap-2">
          {DIFICULTADES.map((nivel) => (
            <button
              key={nivel}
              type="button"
              aria-pressed={borrador.dificultad === nivel}
              onClick={() => cambiar({ dificultad: borrador.dificultad === nivel ? undefined : nivel })}
              className={claseOpcion(borrador.dificultad === nivel)}
            >
              {nivel}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

/** Registro de aprendizaje (HU-65). */
export function FormularioHabilidad(props: PropsFormularioDelTipo) {
  const habilidades = useHabilidades(props.userId);
  if (habilidades.isPending) return <p className="text-tinta-suave">Cargando tus habilidades…</p>;
  if (habilidades.isError) return <p className="text-accion">No pudimos cargar tus habilidades. Revisa tu conexión.</p>;
  if (habilidades.data.length === 0) return <p className="text-tinta-suave">Aún no tienes habilidades. Créalas en Más → Habilidades y vuelve a registrar.</p>;
  return <Campos {...props} habilidades={habilidades.data} />;
}
