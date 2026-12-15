import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Habito, NuevoHabito } from '../domain/habito.ts';
import { crearHabito, leerHabitosActivos, leerObjetivosAbiertos } from '../infrastructure/habitos.ts';

export const claveHabitos = (userId: string) => ['habitos', userId] as const;
export const claveObjetivosAbiertos = (userId: string) => ['objetivos-abiertos', userId] as const;

export function useHabitos(userId: string) {
  return useQuery({ queryKey: claveHabitos(userId), queryFn: leerHabitosActivos });
}

export function useObjetivosAbiertos(userId: string) {
  return useQuery({ queryKey: claveObjetivosAbiertos(userId), queryFn: leerObjetivosAbiertos });
}

export function useCrearHabito(userId: string) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: (nuevo: NuevoHabito) => crearHabito(nuevo),
    onSuccess: (habito) =>
      clienteDeConsultas.setQueryData<readonly Habito[]>(claveHabitos(userId), (anteriores = []) => [...anteriores, habito]),
  });
}
