import { useCheckInsDeRango } from '@/features/check-in';
import { useHabitos, type Habito } from '@/features/habitos';
import { sumarDias } from '@/shared/fechas.ts';
import { DIAS_DE_CONSTANCIA, calcularConstancia, diasDelHabito, type Constancia, type EstadoDelDia } from '../domain/constancia.ts';

export interface ConstanciaDeHabito {
  readonly habito: Habito;
  readonly constancia: Constancia;
  /** Los 28 días, del más antiguo a hoy. */
  readonly dias: readonly EstadoDelDia[];
}

/** Constancia de 28 días de cada hábito activo (HU-39). */
export function useConstancias(userId: string, hoy: string) {
  const habitos = useHabitos(userId);
  const checkIns = useCheckInsDeRango(userId, sumarDias(hoy, 1 - DIAS_DE_CONSTANCIA), hoy);
  const datos: readonly ConstanciaDeHabito[] | undefined =
    habitos.data && checkIns.data
      ? habitos.data.map((habito) => {
          const registros = checkIns.data.filter((checkIn) => checkIn.habitoId === habito.id);
          const dias = diasDelHabito(habito, registros, hoy);
          return { habito, constancia: calcularConstancia(dias), dias };
        })
      : undefined;
  return { datos, cargando: habitos.isPending || checkIns.isPending, error: habitos.isError || checkIns.isError };
}
