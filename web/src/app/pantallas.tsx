// Conectan las pantallas de cada feature con la navegación (las features no conocen las rutas).
import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { PantallaAreas, useAreas } from '@/features/areas';
import { PantallaCheckIn, fechaLocal, useCheckInsDeFecha } from '@/features/check-in';
import { useUsuarioActual } from '@/features/cuenta';
import { AsistenteHabito, configDelHabito, fraseDelPlan, useHabitos } from '@/features/habitos';
import { PantallaHoy } from '@/features/hoy';
import { PantallaMetas, PantallaRevision, TarjetaPrioridades } from '@/features/metas';
import { PantallaMindset, PantallaProgreso } from '@/features/progreso';
import { PantallaNotas, type DescribirEnlace } from '@/features/notas';
import { CrearPreguntas, PantallaRepasos, TarjetaRepasosDeHoy, useRetenciones } from '@/features/repaso';
import { PantallaBiblioteca, PantallaHabilidades, PantallaLibro, PantallaProyecto, PantallaProyectos, PantallaRutinas, PantallaSesion, useHabilidades, useLibros, useLlevarRojosAProblemas, useProyectos } from '@/features/tipos';
import { CAMINOS, PARAMETRO_AREA, caminoCheckIn, caminoLibro, caminoNuevoHabito, caminoProyecto, caminoSesionFuerza } from './caminos.ts';

export function RutaHoy() {
  const userId = useUsuarioActual();
  const [hoy] = useState(() => fechaLocal(new Date()));
  return <PantallaHoy enlaceNuevoHabito={caminoNuevoHabito()} enlaceDelHabito={caminoCheckIn} encabezado={
        <>
          <TarjetaPrioridades userId={userId} hoy={hoy} />
          <TarjetaRepasosDeHoy userId={userId} hoy={hoy} enlace={CAMINOS.REPASOS} />
        </>
      } />;
}

export function RutaAreas() {
  const userId = useUsuarioActual();
  return <PantallaAreas userId={userId} enlaceNuevoHabito={caminoNuevoHabito} />;
}

export function RutaNuevoHabito() {
  const userId = useUsuarioActual();
  const navegar = useNavigate();
  const [parametros] = useSearchParams();
  return (
    <AsistenteHabito
      userId={userId}
      areaInicial={parametros.get(PARAMETRO_AREA)}
      alTerminar={() => navegar(CAMINOS.HOY)}
      alCancelar={() => navegar(-1)}
    />
  );
}

export function RutaRutinas() {
  const userId = useUsuarioActual();
  return <PantallaRutinas userId={userId} />;
}

export function RutaBiblioteca() {
  const userId = useUsuarioActual();
  return <PantallaBiblioteca userId={userId} caminoDelLibro={caminoLibro} />;
}

export function RutaLibro() {
  const userId = useUsuarioActual();
  const navegar = useNavigate();
  const { libroId = '' } = useParams();
  const [hoy] = useState(() => fechaLocal(new Date()));
  return <PantallaLibro userId={userId} libroId={libroId} hoy={hoy} alVolver={() => navegar(CAMINOS.BIBLIOTECA)} />;
}

export function RutaSesionFuerza() {
  const userId = useUsuarioActual();
  const navegar = useNavigate();
  const { habitoId } = useParams();
  const [fecha] = useState(() => fechaLocal(new Date()));
  const habitos = useHabitos(userId);
  if (habitos.isPending) return <p className="text-tinta-suave">Cargando…</p>;
  const habito = habitos.data?.find((candidato) => candidato.id === habitoId);
  if (!habito) {
    return (
      <p role="alert" className="text-accion">
        No encontramos ese hábito. Vuelve a Hoy e inténtalo otra vez.
      </p>
    );
  }
  return (
    <PantallaSesion
      userId={userId}
      habitoId={habito.id}
      frase={fraseDelPlan(habito)}
      fecha={fecha}
      enlaceRutinas={CAMINOS.RUTINAS}
      alTerminar={() => navegar(CAMINOS.HOY)}
      alCancelar={() => navegar(-1)}
    />
  );
}

export function RutaCheckIn() {
  const userId = useUsuarioActual();
  const navegar = useNavigate();
  const { habitoId } = useParams();
  const [fecha] = useState(() => fechaLocal(new Date()));
  const habitos = useHabitos(userId);
  const checkIns = useCheckInsDeFecha(userId, fecha);

  if (habitos.isPending || checkIns.isPending) return <p className="text-tinta-suave">Cargando…</p>;
  const habito = habitos.data?.find((candidato) => candidato.id === habitoId);
  if (!habito || checkIns.isError) {
    return (
      <p role="alert" className="text-accion">
        No encontramos ese hábito. Vuelve a Hoy e inténtalo otra vez.
      </p>
    );
  }
  return (
    <PantallaCheckIn
      userId={userId}
      habito={{
        id: habito.id,
        frase: fraseDelPlan(habito),
        tipo: habito.tipo,
        nivelPorDefecto: habito.nivelPorDefecto,
        config: configDelHabito(habito),
      }}
      fecha={fecha}
      existente={checkIns.data.find((checkIn) => checkIn.habitoId === habito.id) ?? null}
      alTerminar={() => navegar(CAMINOS.HOY)}
      alCancelar={() => navegar(-1)}
      contenidoDelTipo={
        habito.tipo === 'FUERZA' ? (
          <Link
            to={caminoSesionFuerza(habito.id)}
            className="flex min-h-12 items-center justify-center rounded-xl border-2 border-verde font-semibold text-verde dark:text-bien"
          >
            Registrar la sesión de gimnasio
          </Link>
        ) : undefined
      }
    />
  );
}

export function RutaMindset() {
  const userId = useUsuarioActual();
  const navegar = useNavigate();
  const [hoy] = useState(() => fechaLocal(new Date()));
  return <PantallaMindset userId={userId} hoy={hoy} alVolver={() => navegar(CAMINOS.PROGRESO)} />;
}

export function RutaNotas() {
  const userId = useUsuarioActual();
  const habitos = useHabitos(userId);
  const libros = useLibros(userId);
  const proyectos = useProyectos(userId);
  const habilidades = useHabilidades(userId);
  // Nombre y camino de lo que enlaza cada nota (HU-74). Los que aún no tienen pantalla muestran solo su tipo.
  const describirEnlace: DescribirEnlace = ({ entidad, entidadId }) => {
    if (entidad === 'LIBRO') {
      const libro = libros.data?.find((actual) => actual.id === entidadId);
      return libro ? { texto: libro.titulo, camino: caminoLibro(libro.id) } : null;
    }
    if (entidad === 'PROYECTO') {
      const proyecto = proyectos.data?.find((actual) => actual.id === entidadId);
      return proyecto ? { texto: proyecto.nombre, camino: caminoProyecto(proyecto.id) } : null;
    }
    if (entidad === 'HABITO') {
      const habito = habitos.data?.find((actual) => actual.id === entidadId);
      return habito ? { texto: fraseDelPlan(habito), camino: caminoCheckIn(habito.id) } : null;
    }
    if (entidad === 'HABILIDAD') {
      const habilidad = habilidades.data?.find((actual) => actual.id === entidadId);
      return habilidad ? { texto: habilidad.nombre, camino: CAMINOS.HABILIDADES } : null;
    }
    return null;
  };
  // "Crear preguntas" en cada nota (HU-75): la app une notas, repaso y habilidades sin que se importen entre sí.
  const listaDeHabilidades = (habilidades.data ?? []).map(({ id, nombre }) => ({ id, nombre }));
  return (
    <PantallaNotas
      userId={userId}
      describirEnlace={describirEnlace}
      accionesDeNota={(nota) => (
        <CrearPreguntas userId={userId} notaId={nota.id} habilidadInicial={nota.entidad === 'HABILIDAD' ? nota.entidadId : null} habilidades={listaDeHabilidades} />
      )}
    />
  );
}

export function RutaProyectos() {
  const userId = useUsuarioActual();
  const areas = useAreas(userId);
  return <PantallaProyectos userId={userId} areas={areas.data ?? []} caminoDelProyecto={caminoProyecto} />;
}

export function RutaProyecto() {
  const userId = useUsuarioActual();
  const navegar = useNavigate();
  const { proyectoId = '' } = useParams();
  const [hoy] = useState(() => fechaLocal(new Date()));
  return <PantallaProyecto userId={userId} proyectoId={proyectoId} hoy={hoy} alVolver={() => navegar(CAMINOS.PROYECTOS)} />;
}

export function RutaHabilidades() {
  const userId = useUsuarioActual();
  const [hoy] = useState(() => fechaLocal(new Date()));
  const retenciones = useRetenciones(userId, hoy);
  return <PantallaHabilidades userId={userId} hoy={hoy} {...(retenciones.data ? { retenciones: retenciones.data } : {})} />;
}

export function RutaMetas() {
  const userId = useUsuarioActual();
  const [hoy] = useState(() => fechaLocal(new Date()));
  return <PantallaMetas userId={userId} hoy={hoy} />;
}

export function RutaRevision() {
  const userId = useUsuarioActual();
  const [hoy] = useState(() => fechaLocal(new Date()));
  // Al cerrar la revisión, los indicadores en rojo pasan a problemas (HU-40, HU-64).
  const llevarRojos = useLlevarRojosAProblemas(userId);
  return <PantallaRevision userId={userId} hoy={hoy} alGuardar={() => llevarRojos.mutate(hoy)} />;
}

export function RutaRepasos() {
  const userId = useUsuarioActual();
  return <PantallaRepasos userId={userId} />;
}

export function RutaProgreso() {
  const userId = useUsuarioActual();
  const [hoy] = useState(() => fechaLocal(new Date()));
  return <PantallaProgreso userId={userId} hoy={hoy} />;
}
