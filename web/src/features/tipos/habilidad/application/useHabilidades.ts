import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CLAVE_DATOS_DEL_TIPO } from '@/shared/consultas.ts';
import type { Habilidad, NuevaHabilidad } from '../domain/habilidad.ts';
import { actualizarHabilidad, borrarHabilidad, borrarRelacion, crearHabilidad, crearRelacion, leerHabilidades, leerRelaciones } from '../infrastructure/habilidades.ts';

// Bajo la clave de datos del tipo: guardar un registro de aprendizaje las vuelve a leer.
export const claveHabilidades = (userId: string) => [CLAVE_DATOS_DEL_TIPO, userId, 'habilidades'] as const;
const claveRelaciones = (userId: string) => [CLAVE_DATOS_DEL_TIPO, userId, 'relaciones-de-habilidad'] as const;

export const useHabilidades = (userId: string) => useQuery({ queryKey: claveHabilidades(userId), queryFn: leerHabilidades });
export const useRelaciones = (userId: string) => useQuery({ queryKey: claveRelaciones(userId), queryFn: leerRelaciones });

function useMutacionDeHabilidad<Entrada, Salida>(userId: string, funcion: (entrada: Entrada) => Promise<Salida>) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: funcion,
    onSuccess: () => clienteDeConsultas.invalidateQueries({ queryKey: [CLAVE_DATOS_DEL_TIPO, userId] }),
  });
}

export const useCrearHabilidad = (userId: string) => useMutacionDeHabilidad(userId, (nueva: NuevaHabilidad) => crearHabilidad(nueva));
export const useActualizarHabilidad = (userId: string) =>
  useMutacionDeHabilidad(userId, ({ id, cambios }: { readonly id: string; readonly cambios: Partial<Pick<Habilidad, 'nivelPercibido' | 'enRoadmap'>> }) =>
    actualizarHabilidad(id, cambios),
  );
export const useBorrarHabilidad = (userId: string) => useMutacionDeHabilidad(userId, (id: string) => borrarHabilidad(id));
export const useConectar = (userId: string) =>
  useMutacionDeHabilidad(userId, ({ origenId, destinoId }: { readonly origenId: string; readonly destinoId: string }) => crearRelacion(origenId, destinoId));
export const useDesconectar = (userId: string) => useMutacionDeHabilidad(userId, (id: string) => borrarRelacion(id));
