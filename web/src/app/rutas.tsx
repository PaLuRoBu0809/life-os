import type { RouteObject } from 'react-router-dom';
import { CompuertaDeSesion, PantallaCuenta } from '@/features/cuenta';
import { CAMINOS } from './caminos.ts';
import { Disposicion } from './Disposicion.tsx';
import { PantallaMas } from './PantallaMas.tsx';
import { RutaAreas, RutaBiblioteca, RutaCheckIn, RutaHabilidades, RutaHoy, RutaLibro, RutaMindset, RutaNotas, RutaNuevoHabito, RutaProyecto, RutaProyectos, RutaMetas, RutaProgreso, RutaRepasos, RutaRevision, RutaRutinas, RutaSesionFuerza } from './pantallas.tsx';

export const rutas: RouteObject[] = [
  {
    path: CAMINOS.HOY,
    element: (
      <CompuertaDeSesion>
        <Disposicion />
      </CompuertaDeSesion>
    ),
    children: [
      { index: true, element: <RutaHoy /> },
      { path: CAMINOS.AREAS, element: <RutaAreas /> },
      { path: CAMINOS.NUEVO_HABITO, element: <RutaNuevoHabito /> },
      { path: CAMINOS.CHECK_IN, element: <RutaCheckIn /> },
      { path: CAMINOS.CUENTA, element: <PantallaCuenta /> },
      { path: CAMINOS.RUTINAS, element: <RutaRutinas /> },
      { path: CAMINOS.SESION_FUERZA, element: <RutaSesionFuerza /> },
      { path: CAMINOS.PROGRESO, element: <RutaProgreso /> },
      { path: CAMINOS.MAS, element: <PantallaMas /> },
      { path: CAMINOS.PROYECTOS, element: <RutaProyectos /> },
      { path: CAMINOS.PROYECTO, element: <RutaProyecto /> },
      { path: CAMINOS.HABILIDADES, element: <RutaHabilidades /> },
      { path: CAMINOS.REPASOS, element: <RutaRepasos /> },
      { path: CAMINOS.METAS, element: <RutaMetas /> },
      { path: CAMINOS.REVISION, element: <RutaRevision /> },
      { path: CAMINOS.NOTAS, element: <RutaNotas /> },
      { path: CAMINOS.MINDSET, element: <RutaMindset /> },
      { path: CAMINOS.BIBLIOTECA, element: <RutaBiblioteca /> },
      { path: CAMINOS.LIBRO, element: <RutaLibro /> },
    ],
  },
];
