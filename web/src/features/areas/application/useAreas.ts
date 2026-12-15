import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Area, NuevaArea } from '../domain/area.ts';
import { crearArea, leerAreas } from '../infrastructure/areas.ts';

export const claveAreas = (userId: string) => ['areas', userId] as const;

export function useAreas(userId: string) {
  return useQuery({ queryKey: claveAreas(userId), queryFn: leerAreas });
}

export function useCrearArea(userId: string) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: (nueva: NuevaArea) => crearArea(nueva),
    onSuccess: (area) =>
      clienteDeConsultas.setQueryData<readonly Area[]>(claveAreas(userId), (anteriores = []) => [...anteriores, area]),
  });
}
