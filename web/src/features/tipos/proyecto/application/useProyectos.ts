import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CLAVE_DATOS_DEL_TIPO } from '@/shared/consultas.ts';
import type { MedicionResultado, NuevoOkr } from '../domain/okr.ts';
import type { EstadoDeProyecto, NuevoProyecto, Proyecto } from '../domain/proyecto.ts';
import type { NuevoIndicador } from '../domain/scorecard.ts';
import {
  anotarValorSemanal,
  archivarIndicador,
  cambiarEstadoDeProyecto,
  cambiarMetaDeIndicador,
  crearIndicador,
  crearOkr,
  crearProblema,
  crearProyecto,
  guardarMedicionDeResultado,
  guardarProblema,
  leerIndicadores,
  leerOkr,
  leerProblemas,
  leerProyectos,
  llevarRojosAProblemas,
  type Problema,
} from '../infrastructure/proyectos.ts';

// Bajo la clave de datos del tipo: guardar un check-in de construcción los vuelve a leer.
export const claveProyectos = (userId: string) => [CLAVE_DATOS_DEL_TIPO, userId, 'proyectos'] as const;
const claveOkr = (userId: string, okrId: string) => [CLAVE_DATOS_DEL_TIPO, userId, 'okr', okrId] as const;
const claveIndicadores = (userId: string) => [CLAVE_DATOS_DEL_TIPO, userId, 'indicadores'] as const;
const claveProblemas = (userId: string) => [CLAVE_DATOS_DEL_TIPO, userId, 'problemas'] as const;

export const useProyectos = (userId: string) => useQuery({ queryKey: claveProyectos(userId), queryFn: leerProyectos });
export const useOkr = (userId: string, okrId: string | null) =>
  useQuery({ queryKey: claveOkr(userId, okrId ?? ''), queryFn: () => leerOkr(okrId ?? ''), enabled: okrId !== null });
export const useIndicadores = (userId: string) => useQuery({ queryKey: claveIndicadores(userId), queryFn: leerIndicadores });
export const useProblemas = (userId: string) => useQuery({ queryKey: claveProblemas(userId), queryFn: leerProblemas });

/** Mutación que, al terminar, vuelve a leer todo lo del tipo Proyecto. */
function useMutacionDeProyecto<Entrada, Salida>(userId: string, funcion: (entrada: Entrada) => Promise<Salida>) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: funcion,
    onSuccess: () => clienteDeConsultas.invalidateQueries({ queryKey: [CLAVE_DATOS_DEL_TIPO, userId] }),
  });
}

export const useCrearProyecto = (userId: string) => useMutacionDeProyecto(userId, (nuevo: NuevoProyecto) => crearProyecto(nuevo));
export const useCambiarEstadoDeProyecto = (userId: string) =>
  useMutacionDeProyecto(userId, ({ id, estado }: { readonly id: string; readonly estado: EstadoDeProyecto }) => cambiarEstadoDeProyecto(id, estado));
export const useCrearOkr = (userId: string) =>
  useMutacionDeProyecto(userId, ({ proyecto, nuevo, hoy }: { readonly proyecto: Pick<Proyecto, 'id' | 'areaId'>; readonly nuevo: NuevoOkr; readonly hoy: string }) => crearOkr(proyecto, nuevo, hoy));
export const useGuardarResultado = (userId: string) =>
  useMutacionDeProyecto(userId, ({ id, medicion }: { readonly id: string; readonly medicion: MedicionResultado }) => guardarMedicionDeResultado(id, medicion));
export const useCrearIndicador = (userId: string) =>
  useMutacionDeProyecto(userId, ({ proyecto, nuevo }: { readonly proyecto: Pick<Proyecto, 'id' | 'okrId'>; readonly nuevo: NuevoIndicador }) => crearIndicador(proyecto, nuevo));
export const useCambiarMeta = (userId: string) => useMutacionDeProyecto(userId, ({ id, meta }: { readonly id: string; readonly meta: number }) => cambiarMetaDeIndicador(id, meta));
export const useArchivarIndicador = (userId: string) => useMutacionDeProyecto(userId, (id: string) => archivarIndicador(id));
export const useAnotarValor = (userId: string) =>
  useMutacionDeProyecto(userId, ({ id, semana, valor }: { readonly id: string; readonly semana: string; readonly valor: number }) => anotarValorSemanal(id, semana, valor));
export const useCrearProblema = (userId: string) =>
  useMutacionDeProyecto(userId, (nuevo: Pick<Problema, 'proyectoId' | 'indicadorId' | 'semana' | 'descripcion'>) => crearProblema(nuevo));
export const useGuardarProblema = (userId: string) =>
  useMutacionDeProyecto(userId, ({ id, cambios }: { readonly id: string; readonly cambios: { readonly causa: string; readonly accion: string; readonly resuelto: boolean } }) => guardarProblema(id, cambios));

/** Al cerrar la revisión semanal (HU-40). */
export const useLlevarRojosAProblemas = (userId: string) => useMutacionDeProyecto(userId, (hoy: string) => llevarRojosAProblemas(hoy));
