import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { guardarCheckIn, leerCheckInsDeFecha, type CheckInGuardado, type CheckInPorGuardar } from '../infrastructure/checkIns.ts';

export const claveCheckIns = (userId: string, fecha: string) => ['check-ins', userId, fecha] as const;

export function useCheckInsDeFecha(userId: string, fecha: string) {
  return useQuery({ queryKey: claveCheckIns(userId, fecha), queryFn: () => leerCheckInsDeFecha(fecha) });
}

/** Guarda y reemplaza en la caché el check-in de ese hábito y día. */
export function useGuardarCheckIn(userId: string) {
  const clienteDeConsultas = useQueryClient();
  return useMutation({
    mutationFn: (porGuardar: CheckInPorGuardar) => guardarCheckIn(porGuardar),
    onSuccess: (guardado) =>
      clienteDeConsultas.setQueryData<readonly CheckInGuardado[]>(claveCheckIns(userId, guardado.fecha), (anteriores = []) => [
        ...anteriores.filter((checkIn) => checkIn.habitoId !== guardado.habitoId),
        guardado,
      ]),
  });
}
