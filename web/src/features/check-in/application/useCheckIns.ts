import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { guardarCheckIn, leerCheckInsDeFecha, leerCheckInsDeRango, type CheckInGuardado, type CheckInPorGuardar } from '../infrastructure/checkIns.ts';
import { CLAVE_DATOS_DEL_TIPO } from '@/shared/consultas.ts';

export const claveCheckIns = (userId: string, fecha: string) => ['check-ins', userId, fecha] as const;

export function useCheckInsDeFecha(userId: string, fecha: string) {
  return useQuery({ queryKey: claveCheckIns(userId, fecha), queryFn: () => leerCheckInsDeFecha(fecha) });
}

export const claveCheckInsDeRango = (userId: string, desde: string, hasta: string) => ['check-ins-rango', userId, desde, hasta] as const;

export function useCheckInsDeRango(userId: string, desde: string, hasta: string) {
  return useQuery({ queryKey: claveCheckInsDeRango(userId, desde, hasta), queryFn: () => leerCheckInsDeRango(desde, hasta) });
}

/** Guarda y reemplaza en la caché el check-in de ese hábito y día. */
export function useGuardarCheckIn(userId: string) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: (porGuardar: CheckInPorGuardar) => guardarCheckIn(porGuardar),
    onSuccess: (guardado) => {
      clienteDeConsultas.setQueryData<readonly CheckInGuardado[]>(claveCheckIns(userId, guardado.fecha), (anteriores = []) => [
        ...anteriores.filter((checkIn) => checkIn.habitoId !== guardado.habitoId),
        guardado,
      ]);
      // Constancia, KPIs y Semana se recalculan con el registro nuevo.
      void clienteDeConsultas.invalidateQueries({ queryKey: ['check-ins-rango', userId] });
      // Los tipos con tablas propias (p. ej. `sesion_lectura`, que proyecta un trigger) se vuelven a leer.
      void clienteDeConsultas.invalidateQueries({ queryKey: [CLAVE_DATOS_DEL_TIPO, userId] });
    },
  });
}
