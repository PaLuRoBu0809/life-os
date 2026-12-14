import type { RouteObject } from 'react-router-dom';
import { CompuertaDeSesion, PantallaCuenta } from '@/features/cuenta';
import { PantallaHoy } from '@/features/hoy';
import { CAMINOS } from './caminos.ts';
import { Disposicion } from './Disposicion.tsx';

export const rutas: RouteObject[] = [
  {
    path: CAMINOS.HOY,
    element: (
      <CompuertaDeSesion>
        <Disposicion />
      </CompuertaDeSesion>
    ),
    children: [
      { index: true, element: <PantallaHoy /> },
      { path: CAMINOS.CUENTA, element: <PantallaCuenta /> },
    ],
  },
];
