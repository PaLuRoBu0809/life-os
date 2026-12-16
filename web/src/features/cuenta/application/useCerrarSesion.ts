import { useMutation, useQueryClient } from '@tanstack/react-query';
import { borrarDatosLocales } from '@/shared/almacenLocal.ts';
import { cerrarSesionEnSupabase } from '../infrastructure/autenticacion.ts';
import { borrarNombreGuardado } from './nombreGuardado.ts';

/** HU-01, criterio 4: al salir no queda ningún dato en pantalla ni en la caché de TanStack Query. */
export function useCerrarSesion() {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: cerrarSesionEnSupabase,
    onSettled: () => {
      clienteDeConsultas.clear();
      borrarNombreGuardado();
      borrarDatosLocales();
    },
  });
}
