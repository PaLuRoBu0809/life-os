import { useCheckInsDeRango } from '@/features/check-in';
import { useHabitos } from '@/features/habitos';
import { sumarDias } from '@/shared/fechas.ts';
import { DIAS_DE_MINDSET, resumenMindset, type ResumenMindset } from '../domain/mindset.ts';

/** Registros de mindset y su relación con el resto de hábitos (HU-70). */
export function useMindset(userId: string, hoy: string) {
  const habitos = useHabitos(userId);
  const checkIns = useCheckInsDeRango(userId, sumarDias(hoy, 1 - DIAS_DE_MINDSET), hoy);
  const resumen: ResumenMindset | undefined = habitos.data && checkIns.data ? resumenMindset(habitos.data, checkIns.data, hoy) : undefined;
  const hayHabito = habitos.data?.some((habito) => habito.tipo === 'BIENESTAR') ?? false;
  return { resumen, hayHabito, cargando: habitos.isPending || checkIns.isPending, error: habitos.isError || checkIns.isError };
}
