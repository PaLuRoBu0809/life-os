import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/shared/ui/cn.ts';
import type { PropsFormularioDelTipo } from '../../presentation/formularios.ts';
import { claseCampo, claseEtiqueta } from '../../fuerza/presentation/estilos.ts';
import { useLibros } from '../application/useLectura.ts';
import { paginaActual, paginaAnterior, porcentajeLeido, validarPaginaFinal } from '../domain/calculos.ts';
import { MAXIMO_DE_CITAS, type Libro } from '../domain/libro.ts';
import { esquemaDatosLectura } from '../domain/tipo.ts';
import { FormularioLibro } from './FormularioLibro.tsx';

interface Borrador {
  readonly libroId: string;
  readonly minutos: string;
  readonly paginaFinal: string;
  readonly capitulo: string;
  readonly ideaClave: string;
  readonly comoLoAplico: string;
  readonly citas: string;
}

const numeroOIndefinido = (texto: string): number | undefined => (texto.trim() === '' ? undefined : Number(texto));
const textoOIndefinido = (texto: string): string | undefined => (texto.trim() === '' ? undefined : texto.trim());

function borradorInicial(datos: unknown, libros: readonly Libro[]): Borrador {
  const previos = esquemaDatosLectura.safeParse(datos).data;
  if (previos) {
    return {
      libroId: previos.libroId,
      minutos: String(previos.minutos),
      paginaFinal: String(previos.paginaFinal),
      capitulo: previos.capitulo ?? '',
      ideaClave: previos.ideaClave ?? '',
      comoLoAplico: previos.comoLoAplico ?? '',
      citas: previos.citas.join('\n'),
    };
  }
  const leyendo = libros.find((libro) => libro.terminadoEn === null);
  return { libroId: leyendo?.id ?? '', minutos: '', paginaFinal: '', capitulo: '', ideaClave: '', comoLoAplico: '', citas: '' };
}

/** Convierte el borrador en `check_in.datos` y devuelve el primer error (HU-31). */
function validar(borrador: Borrador, libros: readonly Libro[], fecha: string): { readonly datos: unknown; readonly error: string | null } {
  const libro = libros.find((actual) => actual.id === borrador.libroId);
  const paginaFinal = numeroOIndefinido(borrador.paginaFinal);
  const citas = borrador.citas
    .split('\n')
    .map((cita) => cita.trim())
    .filter((cita) => cita !== '');
  const candidato = {
    libroId: borrador.libroId,
    minutos: numeroOIndefinido(borrador.minutos),
    paginaFinal,
    libroTerminado: libro !== undefined && paginaFinal !== undefined && paginaFinal >= libro.paginasTotal,
    capitulo: textoOIndefinido(borrador.capitulo),
    ideaClave: textoOIndefinido(borrador.ideaClave),
    comoLoAplico: textoOIndefinido(borrador.comoLoAplico),
    citas,
  };
  if (!libro) return { datos: candidato, error: 'Elige un libro' };
  const resultado = esquemaDatosLectura.safeParse(candidato);
  if (!resultado.success) return { datos: candidato, error: resultado.error.issues[0]?.message ?? 'Revisa los datos de la lectura' };
  return { datos: resultado.data, error: validarPaginaFinal(resultado.data.paginaFinal, paginaAnterior(libro.sesiones, fecha), libro.paginasTotal) };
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

function CamposDeLectura({ userId, fecha, datos, alCambiar, libros }: PropsFormularioDelTipo & { readonly libros: readonly Libro[] }) {
  const [borrador, setBorrador] = useState<Borrador>(() => borradorInicial(datos, libros));
  const [agregando, setAgregando] = useState(libros.length === 0);

  // Avisa el estado inicial: sin libro elegido el check-in no se puede guardar con datos.
  useEffect(() => {
    const { datos: iniciales, error } = validar(borrador, libros, fecha);
    alCambiar(iniciales, error);
    // Solo al montar; los cambios siguientes avisan desde `cambiar`.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cambiar = (cambios: Partial<Borrador>, conLibros: readonly Libro[] = libros) => {
    const siguiente = { ...borrador, ...cambios };
    setBorrador(siguiente);
    const { datos: nuevos, error } = validar(siguiente, conLibros, fecha);
    alCambiar(nuevos, error);
  };

  const libro = libros.find((actual) => actual.id === borrador.libroId);
  const visibles = libros.filter((actual) => actual.terminadoEn === null || actual.id === borrador.libroId);
  const anterior = libro ? paginaAnterior(libro.sesiones, fecha) : 0;
  const claseTexto = cn(claseCampo, 'min-h-20 py-2');

  if (agregando) {
    return (
      <div className="space-y-2">
        <p className="font-medium text-tinta">{libros.length === 0 ? 'Agrega el libro que estás leyendo' : 'Nuevo libro'}</p>
        <FormularioLibro
          userId={userId}
          alCrear={(nuevo) => {
            setAgregando(false);
            cambiar({ libroId: nuevo.id }, [nuevo, ...libros]);
          }}
          alCancelar={libros.length === 0 ? undefined : () => setAgregando(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Campo id="lectura-libro" etiqueta="Libro">
        <select id="lectura-libro" value={borrador.libroId} onChange={(evento) => cambiar({ libroId: evento.target.value })} className={claseCampo}>
          <option value="">Elige un libro</option>
          {visibles.map((actual) => (
            <option key={actual.id} value={actual.id}>
              {actual.titulo}
            </option>
          ))}
        </select>
      </Campo>
      <button type="button" onClick={() => setAgregando(true)} className="min-h-11 font-medium text-verde dark:text-bien">
        + Agregar otro libro
      </button>

      <div className="grid grid-cols-2 gap-3">
        <Campo id="lectura-minutos" etiqueta="Minutos">
          <input id="lectura-minutos" type="number" inputMode="numeric" value={borrador.minutos} onChange={(evento) => cambiar({ minutos: evento.target.value })} className={claseCampo} />
        </Campo>
        <Campo id="lectura-pagina" etiqueta="Página final">
          <input id="lectura-pagina" type="number" inputMode="numeric" value={borrador.paginaFinal} onChange={(evento) => cambiar({ paginaFinal: evento.target.value })} className={claseCampo} />
        </Campo>
      </div>
      {libro && (
        <p className="text-[13px] text-tinta-suave">
          Ibas en la página {anterior} de {libro.paginasTotal} ({porcentajeLeido(paginaActual(libro.sesiones.filter((sesion) => sesion.fecha < fecha)), libro.paginasTotal)} %).
        </p>
      )}

      <Campo id="lectura-capitulo" etiqueta="Capítulo (opcional)">
        <input id="lectura-capitulo" value={borrador.capitulo} onChange={(evento) => cambiar({ capitulo: evento.target.value })} className={claseCampo} />
      </Campo>
      <Campo id="lectura-idea" etiqueta="Idea clave, sin mirar el libro">
        <textarea id="lectura-idea" value={borrador.ideaClave} onChange={(evento) => cambiar({ ideaClave: evento.target.value })} className={claseTexto} />
      </Campo>
      {borrador.ideaClave.trim() === '' && <p className="text-[13px] text-tinta-suave">Resume en 2 frases sin mirar el libro: así se te queda.</p>}
      <Campo id="lectura-aplico" etiqueta="¿Cómo lo aplicas?">
        <textarea id="lectura-aplico" value={borrador.comoLoAplico} onChange={(evento) => cambiar({ comoLoAplico: evento.target.value })} className={claseTexto} />
      </Campo>
      <Campo id="lectura-citas" etiqueta={`Citas (opcional, una por línea, máximo ${MAXIMO_DE_CITAS})`}>
        <textarea id="lectura-citas" value={borrador.citas} onChange={(evento) => cambiar({ citas: evento.target.value })} className={claseTexto} />
      </Campo>
    </div>
  );
}

/** Datos del tipo Lectura en el check-in (HU-31, 69). */
export function FormularioLectura(props: PropsFormularioDelTipo) {
  const libros = useLibros(props.userId);
  if (libros.isPending) return <p className="text-tinta-suave">Cargando tus libros…</p>;
  if (libros.isError) return <p className="text-accion">No pudimos cargar tus libros. Revisa tu conexión.</p>;
  return <CamposDeLectura {...props} libros={libros.data} />;
}
