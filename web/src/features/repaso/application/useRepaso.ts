import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { sumarDias } from '@/shared/fechas.ts';
import { calificar } from '../domain/fsrs.ts';
import { DIAS_DE_RETENCION } from '@/features/tipos';
import { retencionesPorHabilidad, type Calificacion, type NuevaPregunta } from '../domain/repaso.ts';
import { borrarPregunta, crearPreguntas, leerPreguntas, leerRespuestas, responderRepaso, type EnlaceDePreguntas } from '../infrastructure/repaso.ts';

const CLAVE_REPASO = 'repaso';
const clavePreguntas = (userId: string) => [CLAVE_REPASO, userId, 'preguntas'] as const;
const claveRespuestas = (userId: string, desde: string) => [CLAVE_REPASO, userId, 'respuestas', desde] as const;

export const usePreguntas = (userId: string) => useQuery({ queryKey: clavePreguntas(userId), queryFn: leerPreguntas });

/** Retención de 28 días por habilidad (HU-67). */
export function useRetenciones(userId: string, hoy: string) {
  const desde = sumarDias(hoy, -(DIAS_DE_RETENCION - 1));
  return useQuery({ queryKey: claveRespuestas(userId, desde), queryFn: () => leerRespuestas(desde), select: (respuestas) => retencionesPorHabilidad(respuestas, hoy) });
}

function useMutacionDeRepaso<Entrada>(userId: string, funcion: (entrada: Entrada) => Promise<void>) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({ mutationFn: funcion, onSuccess: () => clienteDeConsultas.invalidateQueries({ queryKey: [CLAVE_REPASO, userId] }) });
}

export const useCrearPreguntas = (userId: string) =>
  useMutacionDeRepaso(userId, ({ preguntas, enlace }: { readonly preguntas: readonly NuevaPregunta[]; readonly enlace: EnlaceDePreguntas }) => crearPreguntas(preguntas, enlace));

export const useResponderRepaso = (userId: string) =>
  useMutacionDeRepaso(userId, ({ preguntaId, estadoFsrs, calificacion, ahora, hoy }: { readonly preguntaId: string; readonly estadoFsrs: unknown; readonly calificacion: Calificacion; readonly ahora: Date; readonly hoy: string }) =>
    responderRepaso(preguntaId, calificacion, calificar(estadoFsrs, calificacion, ahora), hoy),
  );

export const useBorrarPregunta = (userId: string) => useMutacionDeRepaso(userId, (id: string) => borrarPregunta(id));
