import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { necesitaZonaHoraria, type Perfil } from '../domain/perfil.ts';
import { actualizarPerfil, escucharCambiosDePerfil, leerPerfil } from '../infrastructure/perfil.ts';
import { guardarNombre } from './nombreGuardado.ts';

export const clavePerfil = (userId: string) => ['perfil', userId] as const;

export const zonaHorariaDelNavegador = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;

export function usePerfil(userId: string) {
  const consulta = useQuery({ queryKey: clavePerfil(userId), queryFn: () => leerPerfil(userId) });
  const nombre = consulta.data?.nombreVisible;
  useEffect(() => {
    if (nombre) guardarNombre(nombre);
  }, [nombre]);
  return consulta;
}

/** HU-03: al cambiar el perfil en otro dispositivo se invalida la consulta (en vez de mezclar estados a mano). */
export function useSincronizarPerfil(userId: string): void {
  const clienteDeConsultas = useQueryClient();
  useEffect(
    () =>
      escucharCambiosDePerfil(userId, () => {
        void clienteDeConsultas.invalidateQueries({ queryKey: clavePerfil(userId) });
      }),
    [clienteDeConsultas, userId],
  );
}

export function useGuardarNombre(userId: string) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: (nombreVisible: string) => actualizarPerfil(userId, { nombreVisible }),
    onSuccess: (perfil) => clienteDeConsultas.setQueryData(clavePerfil(userId), perfil),
  });
}

/** Criterio 2: el perfil guarda la zona horaria del navegador (con Google llega vacía al registrarse). */
export function useCompletarZonaHoraria(perfil: Perfil | undefined): void {
  const clienteDeConsultas = useQueryClient();
  useEffect(() => {
    if (!perfil || !necesitaZonaHoraria(perfil)) return;
    void actualizarPerfil(perfil.userId, { zonaHoraria: zonaHorariaDelNavegador() }).then(
      (actualizado) => clienteDeConsultas.setQueryData(clavePerfil(perfil.userId), actualizado),
      () => undefined, // se reintenta en la próxima apertura
    );
  }, [clienteDeConsultas, perfil]);
}
