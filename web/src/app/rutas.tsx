import type { RouteObject } from 'react-router-dom';
import { CompuertaDeSesion, PantallaCuenta } from '@/features/cuenta';
import { CAMINOS } from './caminos.ts';
import { Disposicion } from './Disposicion.tsx';
import { RutaAreas, RutaCheckIn, RutaHoy, RutaNuevoHabito, RutaRutinas, RutaSesionFuerza } from './pantallas.tsx';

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
    ],
  },
];
