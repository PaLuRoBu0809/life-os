import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/shared/ui/cn.ts';
import { claseCampo, claseEtiqueta } from '../../fuerza/presentation/estilos.ts';
import type { PropsFormularioDelTipo } from '../../presentation/formularios.ts';
import { useProyectos } from '../application/useProyectos.ts';
import { ESTADOS_DE_PROYECTO, type Proyecto } from '../domain/proyecto.ts';
import { ACERCA_META, esquemaDatosProyecto, type AcercaMeta } from '../domain/tipo.ts';

interface Borrador {
  readonly proyectoId: string;
  readonly avance: string;
  readonly aprendido: string;
  readonly bloqueos: string;
  readonly siguientePaso: string;
  readonly horasProfundas: string;
  readonly acercaMeta: AcercaMeta | undefined;
  readonly porQue: string;
}

const NOMBRE_DE_ACERCA: Readonly<Record<AcercaMeta, string>> = { SI: 'Sí', PARCIAL: 'Parcial', NO: 'No' };

function inicial(datos: unknown, proyectos: readonly Proyecto[]): Borrador {
  const previos = esquemaDatosProyecto.safeParse(datos).data;
  if (previos) {
    return {
      proyectoId: previos.proyectoId,
      avance: previos.avance ?? '',
      aprendido: previos.aprendido ?? '',
      bloqueos: previos.bloqueos ?? '',
      siguientePaso: previos.siguientePaso ?? '',
      horasProfundas: String(previos.horasProfundas),
      acercaMeta: previos.acercaMeta,
      porQue: previos.porQue ?? '',
    };
  }
  const activo = proyectos.find((proyecto) => proyecto.estado === ESTADOS_DE_PROYECTO.ACTIVO);
  return { proyectoId: activo?.id ?? '', avance: '', aprendido: '', bloqueos: '', siguientePaso: '', horasProfundas: '', acercaMeta: undefined, porQue: '' };
}

function validar(borrador: Borrador): { readonly datos: unknown; readonly error: string | null } {
  const texto = (valor: string) => (valor.trim() === '' ? undefined : valor.trim());
  const candidato = Object.fromEntries(
    Object.entries({
      proyectoId: borrador.proyectoId || undefined,
      avance: texto(borrador.avance),
      aprendido: texto(borrador.aprendido),
      bloqueos: texto(borrador.bloqueos),
      siguientePaso: texto(borrador.siguientePaso),
      horasProfundas: borrador.horasProfundas.trim() === '' ? undefined : Number(borrador.horasProfundas.replace(',', '.')),
      acercaMeta: borrador.acercaMeta,
      porQue: texto(borrador.porQue),
    }).filter(([, valor]) => valor !== undefined),
  );
  const resultado = esquemaDatosProyecto.safeParse(candidato);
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

function Campos({ datos, alCambiar, proyectos }: PropsFormularioDelTipo & { readonly proyectos: readonly Proyecto[] }) {
  const [borrador, setBorrador] = useState<Borrador>(() => inicial(datos, proyectos));

  useEffect(() => {
    const { datos: iniciales, error } = validar(borrador);
    alCambiar(iniciales, error);
    // Solo al montar; los cambios siguientes avisan desde `cambiar`.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cambiar = (cambios: Partial<Borrador>) => {
    const siguiente = { ...borrador, ...cambios };
    setBorrador(siguiente);
    const { datos: nuevos, error } = validar(siguiente);
    alCambiar(nuevos, error);
  };
  const claseTexto = cn(claseCampo, 'min-h-16 py-2');
  const visibles = proyectos.filter((proyecto) => proyecto.estado === ESTADOS_DE_PROYECTO.ACTIVO || proyecto.id === borrador.proyectoId);

  return (
    <div className="space-y-4">
      <Campo id="proyecto-elegido" etiqueta="Proyecto">
        <select id="proyecto-elegido" value={borrador.proyectoId} onChange={(evento) => cambiar({ proyectoId: evento.target.value })} className={claseCampo}>
          <option value="">Elige un proyecto</option>
          {visibles.map((proyecto) => (
            <option key={proyecto.id} value={proyecto.id}>
              {proyecto.nombre}
            </option>
          ))}
        </select>
      </Campo>
      <Campo id="proyecto-avance" etiqueta="¿Qué avancé?">
        <textarea id="proyecto-avance" value={borrador.avance} onChange={(evento) => cambiar({ avance: evento.target.value })} className={claseTexto} />
      </Campo>
      <Campo id="proyecto-aprendido" etiqueta="¿Qué aprendí?">
        <textarea id="proyecto-aprendido" value={borrador.aprendido} onChange={(evento) => cambiar({ aprendido: evento.target.value })} className={claseTexto} />
      </Campo>
      <Campo id="proyecto-bloqueos" etiqueta="Bloqueos">
        <textarea id="proyecto-bloqueos" value={borrador.bloqueos} onChange={(evento) => cambiar({ bloqueos: evento.target.value })} className={claseTexto} />
      </Campo>
      <Campo id="proyecto-siguiente" etiqueta="Siguiente paso concreto">
        <input id="proyecto-siguiente" value={borrador.siguientePaso} onChange={(evento) => cambiar({ siguientePaso: evento.target.value })} className={claseCampo} />
      </Campo>
      {borrador.siguientePaso.trim() === '' && <p className="text-[13px] text-tinta-suave">¿Cuál es el siguiente paso? Mañana lo verás arriba del proyecto.</p>}
      <Campo id="proyecto-horas" etiqueta="Horas de trabajo profundo">
        <input
          id="proyecto-horas"
          type="number"
          inputMode="decimal"
          step="0.5"
          value={borrador.horasProfundas}
          onChange={(evento) => cambiar({ horasProfundas: evento.target.value })}
          className={cn(claseCampo, 'w-32')}
        />
      </Campo>
      <fieldset className="space-y-2">
        <legend className={claseEtiqueta}>¿Me acerca a la meta?</legend>
        <div className="grid grid-cols-3 gap-2">
          {Object.values(ACERCA_META).map((opcion) => (
            <button
              key={opcion}
              type="button"
              aria-pressed={borrador.acercaMeta === opcion}
              onClick={() => cambiar({ acercaMeta: borrador.acercaMeta === opcion ? undefined : opcion })}
              className={cn('min-h-11 rounded-xl border font-semibold', borrador.acercaMeta === opcion ? 'border-verde bg-verde text-white' : 'border-borde bg-superficie text-tinta')}
            >
              {NOMBRE_DE_ACERCA[opcion]}
            </button>
          ))}
        </div>
      </fieldset>
      {borrador.acercaMeta && (
        <Campo id="proyecto-por-que" etiqueta="¿Por qué? (una línea)">
          <input id="proyecto-por-que" value={borrador.porQue} onChange={(evento) => cambiar({ porQue: evento.target.value })} className={claseCampo} />
        </Campo>
      )}
    </div>
  );
}

/** Check-in de construcción en menos de 2 minutos (HU-62). */
export function FormularioProyecto(props: PropsFormularioDelTipo) {
  const proyectos = useProyectos(props.userId);
  if (proyectos.isPending) return <p className="text-tinta-suave">Cargando tus proyectos…</p>;
  if (proyectos.isError) return <p className="text-accion">No pudimos cargar tus proyectos. Revisa tu conexión.</p>;
  if (proyectos.data.length === 0) return <p className="text-tinta-suave">Aún no tienes proyectos. Créalo en Más → Proyectos y vuelve a registrar.</p>;
  return <Campos {...props} proyectos={proyectos.data} />;
}
