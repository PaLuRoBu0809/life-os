import { useState, type FormEvent } from 'react';
import { claseBotonPrincipal, claseBotonSecundario, claseCampo, claseEtiqueta } from '../../fuerza/presentation/estilos.ts';
import { useCrearLibro } from '../application/useLectura.ts';
import { esquemaNuevoLibro, type Libro } from '../domain/libro.ts';

interface Props {
  readonly userId: string;
  readonly alCrear: (libro: Libro) => void;
  readonly alCancelar?: (() => void) | undefined;
}

/** Agregar un libro con título, autor y páginas (HU-30). Es un bloque, no un <form>, para poder vivir dentro del check-in. */
export function FormularioLibro({ userId, alCrear, alCancelar }: Props) {
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [paginas, setPaginas] = useState('');
  const [error, setError] = useState<string | null>(null);
  const crear = useCrearLibro(userId);

  const enviar = (evento?: FormEvent) => {
    evento?.preventDefault();
    const resultado = esquemaNuevoLibro.safeParse({ titulo, autor: autor || undefined, paginasTotal: paginas === '' ? undefined : Number(paginas) });
    if (!resultado.success) {
      setError(resultado.error.issues[0]?.message ?? 'Revisa los datos del libro');
      return;
    }
    setError(null);
    crear.mutate(resultado.data, {
      onSuccess: (libro) => {
        setTitulo('');
        setAutor('');
        setPaginas('');
        alCrear(libro);
      },
      onError: () => setError('No pudimos guardar el libro. Revisa tu conexión e inténtalo otra vez.'),
    });
  };

  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">Nuevo libro</legend>
      <div className="space-y-1">
        <label htmlFor="libro-titulo" className={claseEtiqueta}>
          Título
        </label>
        <input id="libro-titulo" value={titulo} onChange={(evento) => setTitulo(evento.target.value)} className={claseCampo} />
      </div>
      <div className="grid grid-cols-[1fr_7rem] gap-2">
        <div className="space-y-1">
          <label htmlFor="libro-autor" className={claseEtiqueta}>
            Autor (opcional)
          </label>
          <input id="libro-autor" value={autor} onChange={(evento) => setAutor(evento.target.value)} className={claseCampo} />
        </div>
        <div className="space-y-1">
          <label htmlFor="libro-paginas" className={claseEtiqueta}>
            Páginas
          </label>
          <input id="libro-paginas" type="number" inputMode="numeric" value={paginas} onChange={(evento) => setPaginas(evento.target.value)} className={claseCampo} />
        </div>
      </div>
      {error && <p className="text-[13px] text-accion">{error}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={() => enviar()} disabled={crear.isPending} className={claseBotonPrincipal}>
          {crear.isPending ? 'Guardando…' : 'Agregar libro'}
        </button>
        {alCancelar && (
          <button type="button" onClick={alCancelar} className={claseBotonSecundario}>
            Cancelar
          </button>
        )}
      </div>
    </fieldset>
  );
}
