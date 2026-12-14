import { useQueryClient } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';
import { ESTADOS_DE_SESION, iniciarSeguimientoDeSesion, useSesion } from '../application/sesion.ts';
import { borrarNombreGuardado } from '../application/nombreGuardado.ts';
import { GuiaInstalacionIos } from './GuiaInstalacionIos.tsx';
import { Portada } from './Portada.tsx';

/** Sin sesión no se muestra nada del usuario: solo la portada (HU-01). */
export function CompuertaDeSesion({ children }: { readonly children: ReactNode }) {
  const sesion = useSesion();
  const clienteDeConsultas = useQueryClient();

  useEffect(iniciarSeguimientoDeSesion, []);

  // Si la sesión termina en otra pestaña o vence, también se limpia la caché.
  useEffect(() => {
    if (sesion.estado !== ESTADOS_DE_SESION.SIN_SESION) return;
    clienteDeConsultas.clear();
    borrarNombreGuardado();
  }, [clienteDeConsultas, sesion.estado]);

  return (
    <>
      {sesion.estado === ESTADOS_DE_SESION.CARGANDO && (
        <output className="grid min-h-dvh place-items-center text-tinta-suave">
          Abriendo Life OS…
        </output>
      )}
      {sesion.estado === ESTADOS_DE_SESION.SIN_SESION && <Portada />}
      {sesion.estado === ESTADOS_DE_SESION.CON_SESION && children}
      <GuiaInstalacionIos />
    </>
  );
}
