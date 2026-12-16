import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Enlace, Nota, NotaPorGuardar } from '../domain/nota.ts';
import { borrarNota, buscarNotas, guardarNota, leerNotas } from '../infrastructure/notas.ts';

export const claveNotas = (userId: string) => ['notas', userId] as const;
export const claveBusquedaDeNotas = (userId: string, consulta: string) => ['notas', userId, 'busqueda', consulta] as const;

export const useNotas = (userId: string) => useQuery({ queryKey: claveNotas(userId), queryFn: leerNotas });

/** Notas enlazadas a un elemento, desde la lista en caché. */
export function useNotasDe(userId: string, enlace: Enlace) {
  const notas = useNotas(userId);
  return { ...notas, data: notas.data?.filter((nota) => nota.entidad === enlace.entidad && nota.entidadId === enlace.entidadId) };
}

export function useBuscarNotas(userId: string, consulta: string) {
  const limpia = consulta.trim();
  return useQuery({
    queryKey: claveBusquedaDeNotas(userId, limpia),
    queryFn: () => buscarNotas(limpia),
    enabled: limpia.length >= 2,
    placeholderData: keepPreviousData,
  });
}

export function useGuardarNota(userId: string) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: ({ id, nota, enlace }: { readonly id: string | null; readonly nota: NotaPorGuardar; readonly enlace: Enlace | null }) => guardarNota(id, nota, enlace),
    onSuccess: (nota) => {
      clienteDeConsultas.setQueryData<readonly Nota[]>(claveNotas(userId), (anteriores = []) => [nota, ...anteriores.filter((actual) => actual.id !== nota.id)]);
      void clienteDeConsultas.invalidateQueries({ queryKey: [...claveNotas(userId), 'busqueda'] });
    },
  });
}

export function useBorrarNota(userId: string) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => borrarNota(id).then(() => id),
    onSuccess: (id) => {
      clienteDeConsultas.setQueryData<readonly Nota[]>(claveNotas(userId), (anteriores = []) => anteriores.filter((actual) => actual.id !== id));
      void clienteDeConsultas.invalidateQueries({ queryKey: [...claveNotas(userId), 'busqueda'] });
    },
  });
}
