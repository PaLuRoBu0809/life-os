import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MetaPorCerrar } from '../domain/avance.ts';
import type { NuevaMeta } from '../domain/meta.ts';
import type { RevisionPorGuardar } from '../domain/revision.ts';
import { archivarMeta, cerrarMetas, crearMeta, guardarRevision, leerMetas, leerRevision } from '../infrastructure/metas.ts';

const CLAVE_METAS = 'metas';
const claveMetas = (userId: string) => [CLAVE_METAS, userId, 'lista'] as const;
const claveRevision = (userId: string, semana: string) => [CLAVE_METAS, userId, 'revision', semana] as const;

export const useMetas = (userId: string) => useQuery({ queryKey: claveMetas(userId), queryFn: leerMetas });
export const useRevision = (userId: string, semana: string) => useQuery({ queryKey: claveRevision(userId, semana), queryFn: () => leerRevision(semana) });

function useMutacionDeMetas<Entrada>(userId: string, funcion: (entrada: Entrada) => Promise<void>) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({ mutationFn: funcion, onSuccess: () => clienteDeConsultas.invalidateQueries({ queryKey: [CLAVE_METAS, userId] }) });
}

export const useCrearMeta = (userId: string) => useMutacionDeMetas(userId, ({ nueva, hoy }: { readonly nueva: NuevaMeta; readonly hoy: string }) => crearMeta(nueva, hoy));
export const useArchivarMeta = (userId: string) => useMutacionDeMetas(userId, (id: string) => archivarMeta(id));
export const useCerrarMetas = (userId: string) => useMutacionDeMetas(userId, (metas: readonly MetaPorCerrar[]) => cerrarMetas(metas));
export const useGuardarRevision = (userId: string) =>
  useMutacionDeMetas(userId, ({ semana, revision }: { readonly semana: string; readonly revision: RevisionPorGuardar }) => guardarRevision(semana, revision));
