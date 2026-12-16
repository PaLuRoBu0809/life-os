import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { useCrearEjercicio, useEjercicios, useGuardarRutina } from '../application/useFuerza.ts';
import {
  CONFIG_POR_DEFECTO,
  GRUPOS_MUSCULARES,
  NOMBRE_DE_GRUPO,
  esquemaNuevaRutina,
  esquemaNuevoEjercicio,
  type GrupoMuscular,
  type Rutina,
} from '../domain/ejercicio.ts';
import { claseBotonPrincipal, claseBotonSecundario, claseCampo, claseEtiqueta } from './estilos.ts';

interface Props {
  readonly userId: string;
  readonly rutina: Rutina | null;
  readonly alTerminar: () => void;
  readonly alCancelar: () => void;
}

interface BorradorEjercicio {
  readonly nombre: string;
  readonly grupoMuscular: GrupoMuscular | '';
  readonly repsMin: string;
  readonly repsMax: string;
  readonly incrementoKg: string;
  readonly descansoSegundos: string;
}

const EJERCICIO_VACIO: BorradorEjercicio = {
  nombre: '',
  grupoMuscular: '',
  repsMin: String(CONFIG_POR_DEFECTO.repsMin),
  repsMax: String(CONFIG_POR_DEFECTO.repsMax),
  incrementoKg: String(CONFIG_POR_DEFECTO.incrementoKg),
  descansoSegundos: String(CONFIG_POR_DEFECTO.descansoSegundos),
};

function FormularioEjercicio({ userId, alCrear }: { readonly userId: string; readonly alCrear: (id: string) => void }) {
  const [borrador, setBorrador] = useState<BorradorEjercicio>(EJERCICIO_VACIO);
  const [error, setError] = useState<string | null>(null);
  const crear = useCrearEjercicio(userId);
  const cambiar = (cambios: Partial<BorradorEjercicio>) => {
    setError(null);
    setBorrador((anterior) => ({ ...anterior, ...cambios }));
  };

  const guardar = () => {
    const resultado = esquemaNuevoEjercicio.safeParse({
      nombre: borrador.nombre,
      grupoMuscular: borrador.grupoMuscular || undefined,
      repsMin: Number(borrador.repsMin),
      repsMax: Number(borrador.repsMax),
      incrementoKg: Number(borrador.incrementoKg.replace(',', '.')),
      descansoSegundos: Number(borrador.descansoSegundos),
    });
    if (!resultado.success) return setError(resultado.error.issues[0]?.message ?? 'Revisa el ejercicio');
    crear.mutate(resultado.data, {
      onSuccess: (ejercicio) => {
        setBorrador(EJERCICIO_VACIO);
        alCrear(ejercicio.id);
      },
    });
  };

  const campoNumero = (id: keyof BorradorEjercicio, etiqueta: string) => (
    <div className="space-y-1">
      <label htmlFor={`ejercicio-${id}`} className={claseEtiqueta}>
        {etiqueta}
      </label>
      <input
        id={`ejercicio-${id}`}
        inputMode="decimal"
        value={borrador[id]}
        onChange={(evento) => cambiar({ [id]: evento.target.value })}
        className={claseCampo}
      />
    </div>
  );

  return (
    <fieldset className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
      <legend className="px-1 font-semibold text-tinta">Nuevo ejercicio</legend>
      <div className="space-y-1">
        <label htmlFor="ejercicio-nombre" className={claseEtiqueta}>
          Nombre
        </label>
        <input id="ejercicio-nombre" value={borrador.nombre} onChange={(evento) => cambiar({ nombre: evento.target.value })} className={claseCampo} />
      </div>
      <div className="space-y-1">
        <label htmlFor="ejercicio-grupo" className={claseEtiqueta}>
          Grupo muscular
        </label>
        <select
          id="ejercicio-grupo"
          value={borrador.grupoMuscular}
          onChange={(evento) => cambiar({ grupoMuscular: evento.target.value as GrupoMuscular })}
          className={claseCampo}
        >
          <option value="">Elige…</option>
          {GRUPOS_MUSCULARES.map((grupo) => (
            <option key={grupo} value={grupo}>
              {NOMBRE_DE_GRUPO[grupo]}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {campoNumero('repsMin', 'Reps mínimas')}
        {campoNumero('repsMax', 'Reps máximas')}
        {campoNumero('incrementoKg', 'Incremento (kg)')}
        {campoNumero('descansoSegundos', 'Descanso (s)')}
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-accion">
          {error}
        </p>
      )}
      {crear.isError && (
        <p role="alert" className="text-[13px] text-accion">
          No pudimos crear el ejercicio. Inténtalo de nuevo.
        </p>
      )}
      <button type="button" onClick={guardar} disabled={crear.isPending} className={claseBotonSecundario}>
        Crear y agregar
      </button>
    </fieldset>
  );
}

/** Crear o editar una rutina con sus ejercicios en orden (HU-19, criterios 1 y 2). */
export function EditorDeRutina({ userId, rutina, alTerminar, alCancelar }: Props) {
  const [nombre, setNombre] = useState(rutina?.nombre ?? '');
  const [elegidos, setElegidos] = useState<readonly string[]>(rutina?.ejercicios ?? []);
  const [error, setError] = useState<string | null>(null);
  const ejercicios = useEjercicios(userId);
  const guardar = useGuardarRutina(userId);
  const porId = new Map((ejercicios.data ?? []).map((ejercicio) => [ejercicio.id, ejercicio] as const));
  const disponibles = (ejercicios.data ?? []).filter((ejercicio) => !elegidos.includes(ejercicio.id));

  const mover = (indice: number, paso: -1 | 1) => {
    const destino = indice + paso;
    if (destino < 0 || destino >= elegidos.length) return;
    const copia = [...elegidos];
    [copia[indice], copia[destino]] = [copia[destino] ?? '', copia[indice] ?? ''];
    setElegidos(copia);
  };

  const enviar = () => {
    const resultado = esquemaNuevaRutina.safeParse({ nombre, ejercicios: elegidos });
    if (!resultado.success) return setError(resultado.error.issues[0]?.message ?? 'Revisa la rutina');
    guardar.mutate({ id: rutina?.id ?? null, rutina: resultado.data }, { onSuccess: alTerminar });
  };

  return (
    <section aria-labelledby="titulo-rutina" className="space-y-5">
      <h2 id="titulo-rutina" className="font-titulo text-[22px] font-bold text-tinta">
        {rutina ? 'Editar rutina' : 'Nueva rutina'}
      </h2>
      <div className="space-y-1">
        <label htmlFor="rutina-nombre" className={claseEtiqueta}>
          Nombre de la rutina
        </label>
        <input
          id="rutina-nombre"
          value={nombre}
          placeholder="Pierna"
          onChange={(evento) => {
            setError(null);
            setNombre(evento.target.value);
          }}
          className={claseCampo}
        />
      </div>

      <ol aria-label="Ejercicios de la rutina" className="space-y-2">
        {elegidos.map((id, indice) => (
          <li key={id} className="flex items-center gap-2 rounded-xl border border-borde bg-superficie p-2 pl-4">
            <span className="flex-1 text-tinta">
              {indice + 1}. {porId.get(id)?.nombre ?? 'Ejercicio'}
            </span>
            <button type="button" aria-label="Subir" onClick={() => mover(indice, -1)} className="flex size-11 items-center justify-center text-tinta-suave">
              <ArrowUp aria-hidden="true" className="size-5" />
            </button>
            <button type="button" aria-label="Bajar" onClick={() => mover(indice, 1)} className="flex size-11 items-center justify-center text-tinta-suave">
              <ArrowDown aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              aria-label={`Quitar ${porId.get(id)?.nombre ?? 'ejercicio'}`}
              onClick={() => setElegidos(elegidos.filter((elegido) => elegido !== id))}
              className="flex size-11 items-center justify-center text-tinta-suave"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </li>
        ))}
      </ol>

      {disponibles.length > 0 && (
        <div className="space-y-1">
          <p className={claseEtiqueta}>Agregar uno que ya tienes</p>
          <div className="flex flex-wrap gap-2">
            {disponibles.map((ejercicio) => (
              <button
                key={ejercicio.id}
                type="button"
                onClick={() => {
                  setError(null);
                  setElegidos([...elegidos, ejercicio.id]);
                }}
                className="flex min-h-11 items-center gap-1 rounded-full border border-borde bg-superficie px-4 text-tinta"
              >
                <Plus aria-hidden="true" className="size-4" />
                {ejercicio.nombre}
              </button>
            ))}
          </div>
        </div>
      )}

      <FormularioEjercicio userId={userId} alCrear={(id) => setElegidos((anteriores) => [...anteriores, id])} />

      {error && (
        <p role="alert" className="text-[14px] text-accion">
          {error}
        </p>
      )}
      {guardar.isError && (
        <p role="alert" className="text-[14px] text-accion">
          No pudimos guardar la rutina. Inténtalo de nuevo.
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={alCancelar} className={claseBotonSecundario}>
          Cancelar
        </button>
        <button type="button" onClick={enviar} disabled={guardar.isPending} className={claseBotonPrincipal}>
          Guardar rutina
        </button>
      </div>
    </section>
  );
}
