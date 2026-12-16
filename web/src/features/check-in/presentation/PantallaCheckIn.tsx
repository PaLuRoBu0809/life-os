import { ArrowLeft } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
  CATALOGO_DE_TIPOS,
  FORMULARIOS_DE_TIPO,
  ESTADOS_DE_CHECK_IN,
  NIVELES_DE_CHECK_IN,
  type ClaveTipo,
  type EstadoCheckIn,
  type NivelCheckIn,
} from '@/features/tipos';
import { NotasEnlazadas } from '@/features/notas';
import { cn } from '@/shared/ui/cn.ts';
import { useGuardarCheckIn } from '../application/useCheckIns.ts';
import {
  CONTEXTOS,
  MOTIVOS_NO_HECHO,
  NOMBRE_DE_CONTEXTO,
  NOMBRE_DE_ESTADO,
  NOMBRE_DE_MOTIVO,
  PREGUNTAS_CONDICIONALES,
  borradorVacio,
  esquemaRegistro,
  incluyeNivel,
  preguntasCondicionales,
  recortarPorNivel,
  type BorradorCheckIn,
  type ClavePreguntaCondicional,
  type Reflexion,
} from '../domain/checkIn.ts';
import type { CheckInGuardado } from '../infrastructure/checkIns.ts';
import type { Json } from '@/shared/supabase/tipos.ts';

export interface HabitoDelCheckIn {
  readonly id: string;
  readonly frase: string;
  readonly tipo: ClaveTipo;
  readonly nivelPorDefecto: NivelCheckIn;
  /** Config del hábito para el formulario del tipo (`configDelHabito`). */
  readonly config: unknown;
}

interface Props {
  readonly userId: string;
  readonly habito: HabitoDelCheckIn;
  readonly fecha: string;
  readonly existente: CheckInGuardado | null;
  readonly alTerminar: () => void;
  readonly alCancelar: () => void;
  /** Contenido propio del tipo en lugar del formulario (p. ej. "Empezar sesión" de Fuerza). */
  readonly contenidoDelTipo?: ReactNode;
}

const NOMBRE_DE_NIVEL: Readonly<Record<NivelCheckIn, string>> = { RAPIDO: 'Rápido', ESTANDAR: 'Estándar', PROFUNDO: 'Profundo' };

const claseEtiqueta = 'block text-[13px] font-medium text-tinta-suave';
const claseTexto = 'min-h-20 w-full rounded-xl border border-borde bg-fondo p-3 text-tinta';

const desdeExistente = (existente: CheckInGuardado): BorradorCheckIn => ({
  nivel: existente.nivel,
  estado: existente.estado,
  motivoNoHecho: existente.motivoNoHecho,
  energia: existente.energia,
  esfuerzo: existente.esfuerzo,
  contexto: existente.contexto,
  reflexion: existente.reflexion,
});

function Chip({ elegido, onClick, children, etiqueta }: { readonly elegido: boolean; readonly onClick: () => void; readonly children: ReactNode; readonly etiqueta?: string }) {
  return (
    <button
      type="button"
      aria-pressed={elegido}
      aria-label={etiqueta}
      onClick={onClick}
      className={cn(
        'min-h-11 min-w-11 rounded-full border px-4 font-medium',
        elegido ? 'border-verde bg-verde text-white' : 'border-borde bg-superficie text-tinta',
      )}
    >
      {children}
    </button>
  );
}

function Escala({ nombre, valor, maximo, alCambiar }: { readonly nombre: string; readonly valor: number | null; readonly maximo: number; readonly alCambiar: (valor: number | null) => void }) {
  return (
    <fieldset className="space-y-2">
      <legend className={claseEtiqueta}>{nombre}</legend>
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: maximo }, (_, indice) => indice + 1).map((numero) => (
          <Chip key={numero} elegido={valor === numero} etiqueta={`${nombre} ${numero}`} onClick={() => alCambiar(valor === numero ? null : numero)}>
            {numero}
          </Chip>
        ))}
      </div>
    </fieldset>
  );
}

function CampoTexto({ id, etiqueta, valor, alCambiar }: { readonly id: string; readonly etiqueta: string; readonly valor: string; readonly alCambiar: (valor: string) => void }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className={claseEtiqueta}>
        {etiqueta}
      </label>
      <textarea id={id} value={valor} onChange={(evento) => alCambiar(evento.target.value)} className={claseTexto} />
    </div>
  );
}

/** Check-in en tres niveles (HU-08, ADR 0013, spec 004). Se abre en el nivel por defecto del hábito. */
export function PantallaCheckIn({ userId, habito, fecha, existente, alTerminar, alCancelar, contenidoDelTipo }: Props) {
  const [borrador, setBorrador] = useState<BorradorCheckIn>(() =>
    existente ? desdeExistente(existente) : borradorVacio(habito.nivelPorDefecto),
  );
  const [errores, setErrores] = useState<Readonly<Record<string, string>>>({});
  const [datos, setDatos] = useState<{ readonly valor: unknown; readonly error: string | null } | null>(null);
  const guardar = useGuardarCheckIn(userId);
  const tipo = CATALOGO_DE_TIPOS[habito.tipo];

  const cambiar = (cambios: Partial<BorradorCheckIn>) => {
    setErrores({});
    setBorrador((anterior) => ({ ...anterior, ...cambios }));
  };
  const cambiarReflexion = (cambios: Partial<Reflexion>) => cambiar({ reflexion: { ...borrador.reflexion, ...cambios } });
  const cambiarCondicional = (clave: ClavePreguntaCondicional, respuesta: string) =>
    cambiarReflexion({ condicionales: { ...borrador.reflexion.condicionales, [clave]: respuesta } });
  const alternarContexto = (contexto: (typeof CONTEXTOS)[number]) =>
    cambiar({
      contexto: borrador.contexto.includes(contexto)
        ? borrador.contexto.filter((elegido) => elegido !== contexto)
        : [...borrador.contexto, contexto],
    });

  const enviar = () => {
    const resultado = esquemaRegistro.safeParse(recortarPorNivel(borrador));
    if (!resultado.success) {
      setErrores(Object.fromEntries(resultado.error.issues.map((issue) => [String(issue.path[0] ?? 'general'), issue.message])));
      return;
    }
    // Los datos del tipo solo se guardan si se vieron (Estándar o más) y se hizo; si no, se conservan los que había.
    const conDatos = datos !== null && incluyeNivel(resultado.data.nivel, NIVELES_DE_CHECK_IN.ESTANDAR) && resultado.data.estado !== ESTADOS_DE_CHECK_IN.NO_HECHO;
    if (conDatos && datos.error) {
      setErrores({ datos: datos.error });
      return;
    }
    guardar.mutate(
      { id: existente?.id ?? null, habitoId: habito.id, fecha, registro: resultado.data, datos: conDatos ? (datos.valor as NonNullable<Json>) : undefined },
      { onSuccess: alTerminar },
    );
  };

  const estandar = incluyeNivel(borrador.nivel, NIVELES_DE_CHECK_IN.ESTANDAR);
  const profundo = incluyeNivel(borrador.nivel, NIVELES_DE_CHECK_IN.PROFUNDO);
  const condicionales = preguntasCondicionales(borrador);
  const Formulario = FORMULARIOS_DE_TIPO[habito.tipo];
  const muestraDatos = estandar && borrador.estado !== ESTADOS_DE_CHECK_IN.NO_HECHO;

  return (
    <section aria-labelledby="titulo-check-in" className="space-y-6">
      <header className="space-y-2">
        <button type="button" onClick={alCancelar} className="-ml-2 flex min-h-11 items-center gap-1 px-2 text-tinta-suave">
          <ArrowLeft aria-hidden="true" className="size-5" />
          Volver
        </button>
        <h1 id="titulo-check-in" className="font-titulo text-[24px] font-bold text-tinta">
          {habito.frase}
        </h1>
      </header>

      <fieldset className="flex rounded-xl border border-borde bg-superficie p-1">
        <legend className="sr-only">Nivel del registro</legend>
        {Object.values(NIVELES_DE_CHECK_IN).map((nivel) => (
          <label
            key={nivel}
            className={cn(
              'flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-lg font-medium has-focus-visible:ring-2 has-focus-visible:ring-verde',
              borrador.nivel === nivel ? 'bg-verde text-white' : 'text-tinta-suave',
            )}
          >
            <input type="radio" name="nivel" className="sr-only" checked={borrador.nivel === nivel} onChange={() => cambiar({ nivel })} />
            {NOMBRE_DE_NIVEL[nivel]}
          </label>
        ))}
      </fieldset>

      <fieldset className="space-y-2">
        <legend className={claseEtiqueta}>¿Cómo te fue?</legend>
        <div className="grid grid-cols-3 gap-2">
          {Object.values(ESTADOS_DE_CHECK_IN).map((estado: EstadoCheckIn) => (
            <button
              key={estado}
              type="button"
              aria-pressed={borrador.estado === estado}
              onClick={() => cambiar({ estado })}
              className={cn(
                'min-h-12 rounded-xl border font-semibold',
                borrador.estado === estado ? 'border-verde bg-verde text-white' : 'border-borde bg-superficie text-tinta',
              )}
            >
              {NOMBRE_DE_ESTADO[estado]}
            </button>
          ))}
        </div>
        {errores.estado && <p className="text-[13px] text-accion">{errores.estado}</p>}
      </fieldset>

      {borrador.estado === ESTADOS_DE_CHECK_IN.NO_HECHO && (
        <fieldset className="space-y-2">
          <legend className={claseEtiqueta}>¿Qué pasó? Sin culpas: sirve para ajustar el plan.</legend>
          <div className="flex flex-wrap gap-2">
            {MOTIVOS_NO_HECHO.map((motivo) => (
              <Chip key={motivo} elegido={borrador.motivoNoHecho === motivo} onClick={() => cambiar({ motivoNoHecho: motivo })}>
                {NOMBRE_DE_MOTIVO[motivo]}
              </Chip>
            ))}
          </div>
          {errores.motivoNoHecho && <p className="text-[13px] text-accion">{errores.motivoNoHecho}</p>}
        </fieldset>
      )}

      {muestraDatos && contenidoDelTipo}
      {muestraDatos && Formulario && (
        <section aria-label={`Datos de ${tipo.nombre}`} className="space-y-2 rounded-2xl border border-borde bg-superficie p-4">
          <Formulario
            userId={userId}
            habitoId={habito.id}
            config={habito.config}
            fecha={fecha}
            datos={datos?.valor ?? existente?.datos ?? null}
            alCambiar={(valor, error) => {
              setErrores({});
              setDatos({ valor, error });
            }}
          />
          {errores.datos && <p className="text-[13px] text-accion">{errores.datos}</p>}
        </section>
      )}

      {estandar && (
        <>
          <Escala nombre="Energía" valor={borrador.energia} maximo={5} alCambiar={(energia) => cambiar({ energia })} />
          <fieldset className="space-y-2">
            <legend className={claseEtiqueta}>Contexto</legend>
            <div className="flex flex-wrap gap-2">
              {CONTEXTOS.map((contexto) => (
                <Chip key={contexto} elegido={borrador.contexto.includes(contexto)} onClick={() => alternarContexto(contexto)}>
                  {NOMBRE_DE_CONTEXTO[contexto]}
                </Chip>
              ))}
            </div>
          </fieldset>
          <CampoTexto
            id="como-fue"
            etiqueta={tipo.preguntas[0] ?? '¿Cómo te fue y qué aprendiste?'}
            valor={borrador.reflexion.comoFue}
            alCambiar={(comoFue) => cambiarReflexion({ comoFue })}
          />
          {condicionales.map((clave) => (
            <CampoTexto
              key={clave}
              id={`condicional-${clave}`}
              etiqueta={PREGUNTAS_CONDICIONALES[clave]}
              valor={borrador.reflexion.condicionales[clave] ?? ''}
              alCambiar={(respuesta) => cambiarCondicional(clave, respuesta)}
            />
          ))}
        </>
      )}

      {profundo && (
        <>
          <Escala nombre="Esfuerzo" valor={borrador.esfuerzo} maximo={10} alCambiar={(esfuerzo) => cambiar({ esfuerzo })} />
          <CampoTexto id="por-que" etiqueta="¿Por qué crees que salió así?" valor={borrador.reflexion.porQue} alCambiar={(porQue) => cambiarReflexion({ porQue })} />
          <CampoTexto id="ajuste" etiqueta="¿Qué ajustas la próxima vez?" valor={borrador.reflexion.ajuste} alCambiar={(ajuste) => cambiarReflexion({ ajuste })} />
        </>
      )}

      <CampoTexto id="nota" etiqueta="Nota (opcional)" valor={borrador.reflexion.nota} alCambiar={(nota) => cambiarReflexion({ nota })} />

      {guardar.isError && (
        <p role="alert" className="text-[14px] text-accion">
          No pudimos guardar. Inténtalo de nuevo.
        </p>
      )}
      <button
        type="button"
        onClick={enviar}
        disabled={guardar.isPending}
        className="min-h-12 w-full rounded-xl bg-verde px-5 font-semibold text-white disabled:opacity-50"
      >
        {guardar.isPending ? 'Guardando…' : 'Guardar'}
      </button>
      {existente && <NotasEnlazadas userId={userId} enlace={{ entidad: 'CHECK_IN', entidadId: existente.id }} />}
    </section>
  );
}
