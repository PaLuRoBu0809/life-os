import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CLAVE_DATOS_DEL_TIPO } from '@/shared/consultas.ts';
import type { Libro, NuevoLibro } from '../domain/libro.ts';
import { crearLibro, leerLibros, marcarTerminado } from '../infrastructure/lectura.ts';

// Cuelga de la clave de datos del tipo: guardar un check-in la invalida y el avance se actualiza.
export const claveLibros = (userId: string) => [CLAVE_DATOS_DEL_TIPO, userId, 'libros'] as const;

export const useLibros = (userId: string) => useQuery({ queryKey: claveLibros(userId), queryFn: leerLibros });

function reemplazar(libro: Libro) {
  return (anteriores: readonly Libro[] = []): readonly Libro[] => [libro, ...anteriores.filter((actual) => actual.id !== libro.id)];
}

export function useCrearLibro(userId: string) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: (nuevo: NuevoLibro) => crearLibro(nuevo),
    onSuccess: (libro) => clienteDeConsultas.setQueryData<readonly Libro[]>(claveLibros(userId), reemplazar(libro)),
  });
}

export function useMarcarTerminado(userId: string) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: ({ libroId, fecha }: { readonly libroId: string; readonly fecha: string | null }) => marcarTerminado(libroId, fecha),
    onSuccess: (libro) =>
      clienteDeConsultas.setQueryData<readonly Libro[]>(claveLibros(userId), (anteriores = []) =>
        anteriores.map((actual) => (actual.id === libro.id ? libro : actual)),
      ),
  });
}
