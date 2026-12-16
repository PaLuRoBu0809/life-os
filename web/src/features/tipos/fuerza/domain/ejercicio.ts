// Ejercicios y rutinas (HU-19): nombre, grupo muscular y su configuración de progresión y descanso.
import { z } from 'zod';

export const GRUPOS_MUSCULARES = ['PECHO', 'ESPALDA', 'PIERNA', 'GLUTEO', 'HOMBRO', 'BRAZO', 'CORE', 'OTRO'] as const;
export type GrupoMuscular = (typeof GRUPOS_MUSCULARES)[number];

export const NOMBRE_DE_GRUPO: Readonly<Record<GrupoMuscular, string>> = {
  PECHO: 'Pecho',
  ESPALDA: 'Espalda',
  PIERNA: 'Pierna',
  GLUTEO: 'Glúteo',
  HOMBRO: 'Hombro',
  BRAZO: 'Brazo',
  CORE: 'Core',
  OTRO: 'Otro',
};

/** Valores por defecto del criterio 2: 6–12 reps, +2,5 kg y 2:30 de descanso. */
export const CONFIG_POR_DEFECTO = { repsMin: 6, repsMax: 12, incrementoKg: 2.5, descansoSegundos: 150 } as const;

export const esquemaNuevoEjercicio = z
  .object({
    nombre: z.string().trim().min(1, 'Escribe el nombre del ejercicio').max(60, 'Máximo 60 caracteres'),
    grupoMuscular: z.enum(GRUPOS_MUSCULARES, { error: 'Elige el grupo muscular' }),
    repsMin: z.number({ error: 'Escribe un número' }).int().min(1, 'Mínimo 1').max(100),
    repsMax: z.number({ error: 'Escribe un número' }).int().min(1, 'Mínimo 1').max(100),
    incrementoKg: z.number({ error: 'Escribe un número' }).positive('Debe ser mayor que 0').max(99),
    descansoSegundos: z.number({ error: 'Escribe un número' }).int().min(0).max(1800, 'Máximo 30 minutos'),
  })
  .refine((ejercicio) => ejercicio.repsMax >= ejercicio.repsMin, { message: 'El máximo de repeticiones no puede ser menor que el mínimo', path: ['repsMax'] });

export type NuevoEjercicio = z.infer<typeof esquemaNuevoEjercicio>;

export interface Ejercicio extends NuevoEjercicio {
  readonly id: string;
}

export interface Rutina {
  readonly id: string;
  readonly nombre: string;
  /** Ids de ejercicio en su orden. */
  readonly ejercicios: readonly string[];
}

export const esquemaNuevaRutina = z.object({
  nombre: z.string().trim().min(1, 'Ponle nombre a la rutina').max(60, 'Máximo 60 caracteres'),
  ejercicios: z.array(z.uuid()).min(1, 'Agrega al menos un ejercicio'),
});
export type NuevaRutina = z.infer<typeof esquemaNuevaRutina>;
