import { formatearMinuto } from '@/shared/fechas/hora';

/** En minutos desde la medianoche. `despertar` es `null` hasta que la persona lo pone. */
export type Horas = { readonly despertar: number | null; readonly cierre: number };

export type Horario = {
  readonly entreSemana: Horas;
  /** `null`: sábado y domingo son iguales a los demás días. */
  readonly finDeSemana: Horas | null;
  /** Hasta esta hora Organiza tu día sale completo (HU-HOY-01). */
  readonly limiteOrganiza: number;
};

/** Sugerencia editable (decisión A4). La hora de despertar no trae ninguna. */
export const CIERRE_SUGERIDO = 21 * 60;
export const LIMITE_ORGANIZA_SUGERIDO = 12 * 60;

export const FALLAS_DE_HORARIO = ['falta_despertar', 'cierre_antes'] as const;
export type FallaDeHorario = (typeof FALLAS_DE_HORARIO)[number];

export const MENSAJE_DE_HORARIO: Readonly<Record<FallaDeHorario, string>> = {
  falta_despertar: 'Elige a qué hora te despiertas.',
  cierre_antes: `El cierre va después de despertarte y antes de las ${formatearMinuto(0)}.`,
};

export function revisarHoras({ despertar, cierre }: Horas): FallaDeHorario | null {
  if (despertar === null) return 'falta_despertar';
  return cierre > despertar ? null : 'cierre_antes';
}

const DOMINGO = 0;
const SABADO = 6;

/** Las horas que rigen ese día. */
export function horasDelDia(
  { entreSemana, finDeSemana }: Pick<Horario, 'entreSemana' | 'finDeSemana'>,
  dia: Date,
): Horas {
  const esFinDeSemana = dia.getDay() === DOMINGO || dia.getDay() === SABADO;
  return esFinDeSemana && finDeSemana ? finDeSemana : entreSemana;
}
