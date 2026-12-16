import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { estadoDeRecordatorios, type Preferencias } from '../domain/preferencias.ts';
import { describirDispositivo, permisoActual, soportaPush, suscribir, suscripcionActual } from '../infrastructure/navegador.ts';
import { borrarSuscripcion, guardarPreferencias, guardarSuscripcion, leerPreferencias } from '../infrastructure/recordatorios.ts';

export const clavePreferencias = (userId: string) => ['preferencias-recordatorios', userId] as const;
export const claveDispositivo = (userId: string) => ['suscripcion-push', userId] as const;

const llavePublica = (): string | undefined => import.meta.env.VITE_VAPID_PUBLIC_KEY || undefined;

export const usePreferencias = (userId: string) => useQuery({ queryKey: clavePreferencias(userId), queryFn: () => leerPreferencias(userId) });

export function useGuardarPreferencias(userId: string) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: (preferencias: Preferencias) => guardarPreferencias(userId, preferencias),
    onSuccess: (preferencias) => clienteDeConsultas.setQueryData(clavePreferencias(userId), preferencias),
  });
}

/** Estado de los recordatorios en este dispositivo y cómo activarlos o apagarlos. */
export function useRecordatoriosDelDispositivo(userId: string) {
  const clienteDeConsultas = useQueryClient();
  const suscripcion = useQuery({ queryKey: claveDispositivo(userId), queryFn: suscripcionActual, enabled: soportaPush() });
  const estado = estadoDeRecordatorios({ soportaPush: soportaPush(), llavePublica: llavePublica(), permiso: permisoActual(), suscrito: Boolean(suscripcion.data) });

  const activar = useMutation({
    mutationFn: async () => {
      const llave = llavePublica();
      if (!llave) throw new Error('SIN_LLAVE');
      const nueva = await suscribir(llave);
      await guardarSuscripcion(nueva.toJSON(), describirDispositivo());
      return nueva;
    },
    onSuccess: (nueva) => clienteDeConsultas.setQueryData(claveDispositivo(userId), nueva),
  });

  const desactivar = useMutation({
    mutationFn: async () => {
      const actual = await suscripcionActual();
      if (!actual) return;
      await borrarSuscripcion(actual.endpoint);
      await actual.unsubscribe();
    },
    onSuccess: () => clienteDeConsultas.setQueryData(claveDispositivo(userId), null),
  });

  return { estado, activar, desactivar };
}
