import { useEffect, useState } from 'react';
import { cn } from '@/shared/ui/cn.ts';
import { claseCampo, claseEtiqueta } from '../../fuerza/presentation/estilos.ts';
import type { PropsFormularioDelTipo } from '../../presentation/formularios.ts';
import { ESCALA_MAXIMA, ESCALA_MINIMA, esquemaDatosBienestar, type DatosBienestar } from '../domain/tipo.ts';

type CampoDeEscala = 'animo' | 'energia' | 'enfoque';
type CampoDeTexto = 'palabra' | 'queFunciono' | 'queNo' | 'leccion';

interface Borrador {
  readonly animo?: number | undefined;
  readonly energia?: number | undefined;
  readonly enfoque?: number | undefined;
  readonly horasDeSueno: string;
  readonly palabra: string;
  readonly queFunciono: string;
  readonly queNo: string;
  readonly leccion: string;
}

const VALORES_DE_ESCALA = Array.from({ length: ESCALA_MAXIMA - ESCALA_MINIMA + 1 }, (_, indice) => indice + ESCALA_MINIMA);

function inicial(datos: unknown): Borrador {
  const previos: Partial<DatosBienestar> = esquemaDatosBienestar.safeParse(datos).data ?? {};
  return {
    animo: previos.animo,
    energia: previos.energia,
    enfoque: previos.enfoque,
    horasDeSueno: previos.horasDeSueno === undefined ? '' : String(previos.horasDeSueno),
    palabra: previos.palabra ?? '',
    queFunciono: previos.queFunciono ?? '',
    queNo: previos.queNo ?? '',
    leccion: previos.leccion ?? '',
  };
}

function validar(borrador: Borrador): { readonly datos: unknown; readonly error: string | null } {
  const texto = (valor: string) => (valor.trim() === '' ? undefined : valor.trim());
  const candidato = Object.fromEntries(
    Object.entries({
      animo: borrador.animo,
      energia: borrador.energia,
      enfoque: borrador.enfoque,
      horasDeSueno: borrador.horasDeSueno.trim() === '' ? undefined : Number(borrador.horasDeSueno.replace(',', '.')),
      palabra: texto(borrador.palabra),
      queFunciono: texto(borrador.queFunciono),
      queNo: texto(borrador.queNo),
      leccion: texto(borrador.leccion),
    }).filter(([, valor]) => valor !== undefined),
  );
  const resultado = esquemaDatosBienestar.safeParse(candidato);
  return resultado.success ? { datos: resultado.data, error: null } : { datos: candidato, error: resultado.error.issues[0]?.message ?? 'Revisa tu registro' };
}

function Escala({ campo, titulo, valor, alElegir }: { readonly campo: CampoDeEscala; readonly titulo: string; readonly valor: number | undefined; readonly alElegir: (campo: CampoDeEscala, valor: number | undefined) => void }) {
  return (
    <fieldset className="space-y-2">
      <legend className={claseEtiqueta}>{titulo}</legend>
      <div className="grid grid-cols-5 gap-2">
        {VALORES_DE_ESCALA.map((opcion) => (
          <button
            key={opcion}
            type="button"
            aria-pressed={valor === opcion}
            aria-label={`${titulo}: ${opcion} de ${ESCALA_MAXIMA}`}
            onClick={() => alElegir(campo, valor === opcion ? undefined : opcion)}
            className={cn('min-h-11 rounded-xl border font-semibold', valor === opcion ? 'border-verde bg-verde text-white' : 'border-borde bg-superficie text-tinta')}
          >
            {opcion}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Mindset en menos de un minuto (HU-70): solo el ánimo es obligatorio. */
export function FormularioBienestar({ datos, alCambiar }: PropsFormularioDelTipo) {
  const [borrador, setBorrador] = useState<Borrador>(() => inicial(datos));

  // Avisa el estado inicial: sin ánimo no se guardan datos del tipo.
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
  const elegir = (campo: CampoDeEscala, valor: number | undefined) => cambiar({ [campo]: valor });
  const escribir = (campo: CampoDeTexto) => (evento: { readonly target: { readonly value: string } }) => cambiar({ [campo]: evento.target.value });
  const claseTexto = cn(claseCampo, 'min-h-16 py-2');

  return (
    <div className="space-y-4">
      <Escala campo="animo" titulo="Ánimo" valor={borrador.animo} alElegir={elegir} />
      <div className="space-y-1">
        <label htmlFor="bienestar-palabra" className={claseEtiqueta}>
          Una palabra para hoy (opcional)
        </label>
        <input id="bienestar-palabra" value={borrador.palabra} onChange={escribir('palabra')} className={claseCampo} />
      </div>
      <Escala campo="energia" titulo="Energía" valor={borrador.energia} alElegir={elegir} />
      <Escala campo="enfoque" titulo="Enfoque" valor={borrador.enfoque} alElegir={elegir} />
      <div className="space-y-1">
        <label htmlFor="bienestar-sueno" className={claseEtiqueta}>
          Horas de sueño (opcional)
        </label>
        <input id="bienestar-sueno" type="number" inputMode="decimal" step="0.5" value={borrador.horasDeSueno} onChange={(evento) => cambiar({ horasDeSueno: evento.target.value })} className={cn(claseCampo, 'w-32')} />
      </div>
      <details className="space-y-3">
        <summary className="min-h-11 cursor-pointer py-2 font-medium text-verde dark:text-bien">Qué funcionó, qué no y una lección</summary>
        <div className="space-y-3 pt-2">
          <div className="space-y-1">
            <label htmlFor="bienestar-funciono" className={claseEtiqueta}>
              ¿Qué funcionó?
            </label>
            <textarea id="bienestar-funciono" value={borrador.queFunciono} onChange={escribir('queFunciono')} className={claseTexto} />
          </div>
          <div className="space-y-1">
            <label htmlFor="bienestar-no" className={claseEtiqueta}>
              ¿Qué no?
            </label>
            <textarea id="bienestar-no" value={borrador.queNo} onChange={escribir('queNo')} className={claseTexto} />
          </div>
          <div className="space-y-1">
            <label htmlFor="bienestar-leccion" className={claseEtiqueta}>
              Una lección
            </label>
            <textarea id="bienestar-leccion" value={borrador.leccion} onChange={escribir('leccion')} className={claseTexto} />
          </div>
        </div>
      </details>
    </div>
  );
}
