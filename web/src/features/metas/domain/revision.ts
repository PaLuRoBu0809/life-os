// Revisión semanal (HU-40). Puro.
import { z } from 'zod';
import { diaDeLaSemana, lunesDeLaSemana, rangoDeFechas, sumarDias } from '@/shared/fechas.ts';

const DOMINGO = 0;
export const MAXIMO_DE_PRIORIDADES = 3;

/** El domingo se revisa la semana que termina; otro día, la semana pasada (P-33). Devuelve su lunes. */
export const semanaARevisar = (hoy: string): string => (diaDeLaSemana(hoy) === DOMINGO ? lunesDeLaSemana(hoy) : sumarDias(lunesDeLaSemana(hoy), -7));

/** Las prioridades que se ven en Hoy son las de la revisión de la semana anterior (HU-40). */
export const semanaDeLasPrioridades = (hoy: string): string => sumarDias(lunesDeLaSemana(hoy), -7);

export const esquemaRevision = z.object({
  funciono: z.string().trim().max(2000, 'Máximo 2000 caracteres'),
  noFunciono: z.string().trim().max(2000, 'Máximo 2000 caracteres'),
  prioridades: z
    .array(z.string().trim().max(200, 'Cada prioridad va en máximo 200 caracteres'))
    .transform((prioridades) => prioridades.filter((prioridad) => prioridad !== ''))
    .refine((prioridades) => prioridades.length <= MAXIMO_DE_PRIORIDADES, `Máximo ${MAXIMO_DE_PRIORIDADES} prioridades`),
});
export type RevisionPorGuardar = z.infer<typeof esquemaRevision>;

export interface Revision extends RevisionPorGuardar {
  readonly semana: string;
}

export interface HabitoParaRevision {
  readonly id: string;
  readonly areaId: string;
  readonly nombre: string;
  readonly dias: readonly number[];
  readonly creadoEn: string;
}

export interface CheckInParaRevision {
  readonly habitoId: string;
  readonly fecha: string;
  readonly estado: string;
}

export interface ResumenDeHabito {
  readonly habitoId: string;
  readonly nombre: string;
  readonly hechos: number;
  readonly planeados: number;
}

export interface ResumenDeArea {
  readonly areaId: string;
  readonly nombre: string;
  readonly habitos: readonly ResumenDeHabito[];
}

const CUMPLIDOS: readonly string[] = ['HECHO', 'PARCIAL'];

/** KPIs semanales de cada área: días cumplidos contra días planeados por hábito (HU-40). */
export function resumenSemanalPorArea(
  areas: readonly { readonly id: string; readonly nombre: string }[],
  habitos: readonly HabitoParaRevision[],
  checkIns: readonly CheckInParaRevision[],
  lunes: string,
): readonly ResumenDeArea[] {
  const dias = rangoDeFechas(lunes, sumarDias(lunes, 6));
  return areas
    .map((area) => ({
      areaId: area.id,
      nombre: area.nombre,
      habitos: habitos
        .filter((habito) => habito.areaId === area.id)
        .map((habito) => {
          const delHabito = dias.filter((dia) => dia >= habito.creadoEn);
          return {
            habitoId: habito.id,
            nombre: habito.nombre,
            planeados: delHabito.filter((dia) => habito.dias.includes(diaDeLaSemana(dia))).length,
            hechos: new Set(checkIns.filter((checkIn) => checkIn.habitoId === habito.id && CUMPLIDOS.includes(checkIn.estado) && delHabito.includes(checkIn.fecha)).map((checkIn) => checkIn.fecha)).size,
          };
        }),
    }))
    .filter((area) => area.habitos.length > 0);
}
