import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { claveLocal } from '@/shared/almacenLocal.ts';
import type { Ejercicio, NuevaRutina, NuevoEjercicio, Rutina } from '../domain/ejercicio.ts';
import type { SesionEnCurso, SesionPorGuardar } from '../domain/sesion.ts';
import { crearEjercicio, guardarRutina, guardarSesion, leerContextoDeRutina, leerEjercicios, leerRutinas } from '../infrastructure/fuerza.ts';

export const claveEjercicios = (userId: string) => ['ejercicios', userId] as const;
export const claveRutinas = (userId: string) => ['rutinas', userId] as const;
export const claveContextoDeRutina = (userId: string, rutinaId: string, hoy: string) => ['contexto-rutina', userId, rutinaId, hoy] as const;

export const useEjercicios = (userId: string) => useQuery({ queryKey: claveEjercicios(userId), queryFn: leerEjercicios });
export const useRutinas = (userId: string) => useQuery({ queryKey: claveRutinas(userId), queryFn: leerRutinas });

export function useCrearEjercicio(userId: string) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: (nuevo: NuevoEjercicio) => crearEjercicio(nuevo),
    onSuccess: (ejercicio) =>
      clienteDeConsultas.setQueryData<readonly Ejercicio[]>(claveEjercicios(userId), (anteriores = []) => [...anteriores, ejercicio]),
  });
}

export function useGuardarRutina(userId: string) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: ({ id, rutina }: { readonly id: string | null; readonly rutina: NuevaRutina }) => guardarRutina(id, rutina),
    onSuccess: (rutina) =>
      clienteDeConsultas.setQueryData<readonly Rutina[]>(claveRutinas(userId), (anteriores = []) => [
        ...anteriores.filter((actual) => actual.id !== rutina.id),
        rutina,
      ]),
  });
}

export function useContextoDeRutina(userId: string, rutinaId: string | null, habitoId: string, hoy: string) {
  return useQuery({
    queryKey: claveContextoDeRutina(userId, rutinaId ?? '', hoy),
    queryFn: () => leerContextoDeRutina(rutinaId ?? '', habitoId, hoy),
    enabled: rutinaId !== null,
  });
}

export function useGuardarSesion(userId: string) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: (sesion: SesionPorGuardar) => guardarSesion(sesion),
    onSuccess: () => {
      void clienteDeConsultas.invalidateQueries({ queryKey: ['check-ins', userId] });
      void clienteDeConsultas.invalidateQueries({ queryKey: ['check-ins-rango', userId] });
      void clienteDeConsultas.invalidateQueries({ queryKey: ['contexto-rutina', userId] });
    },
  });
}

interface AlmacenDeSesion {
  readonly sesion: SesionEnCurso | null;
  readonly fijar: (sesion: SesionEnCurso | null) => void;
}

/** Sesión en curso persistida en el teléfono: sin conexión no se pierde nada (spec 005). */
export const useSesionDeFuerza = create<AlmacenDeSesion>()(
  persist((fijar) => ({ sesion: null, fijar: (sesion) => fijar({ sesion }) }), {
    name: claveLocal('sesion-fuerza'),
    storage: createJSONStorage(() => localStorage),
    partialize: (estado) => ({ sesion: estado.sesion }),
  }),
);
