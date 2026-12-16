// Repaso por pregunta (HU-75, 56, 27, 67; ADR 0014, 0020). Puro.
import { z } from 'zod';
import { calcularRetencion, type Retencion } from '@/features/tipos';
import { diasEntre, fechaLocal } from '@/shared/fechas.ts';

/** Calificación de FSRS: 1 Otra vez, 2 Difícil, 3 Bien, 4 Fácil. */
export const CALIFICACIONES = { OTRA_VEZ: 1, DIFICIL: 2, BIEN: 3, FACIL: 4 } as const;
export type Calificacion = (typeof CALIFICACIONES)[keyof typeof CALIFICACIONES];

export const NOMBRE_DE_CALIFICACION: Readonly<Record<Calificacion, string>> = { 1: 'Otra vez', 2: 'Difícil', 3: 'Bien', 4: 'Fácil' };

/** Acierto = la recordó, aunque costara (todo menos "Otra vez"). */
export const esAcierto = (calificacion: Calificacion): boolean => calificacion !== CALIFICACIONES.OTRA_VEZ;

/** Un repaso vencido hace más de 2 días se muestra como "Atrasado" (HU-27). */
export const DIAS_PARA_ATRASADO = 2;
export const estaAtrasado = (fechaDeVencimiento: string, hoy: string): boolean => diasEntre(fechaDeVencimiento, hoy) > DIAS_PARA_ATRASADO;

export const MAXIMO_DE_PREGUNTAS = 3;

const esquemaPregunta = z.object({
  enunciado: z.string().trim().min(1, 'Escribe la pregunta').max(500, 'La pregunta va en máximo 500 caracteres'),
  respuesta: z.string().trim().min(1, 'Escribe la respuesta').max(2000, 'La respuesta va en máximo 2000 caracteres'),
});
export type NuevaPregunta = z.infer<typeof esquemaPregunta>;

/** De 1 a 3 preguntas con su respuesta por vez (HU-75). */
export const esquemaNuevasPreguntas = z.array(esquemaPregunta).min(1, 'Escribe al menos una pregunta').max(MAXIMO_DE_PREGUNTAS, `Escribe de 1 a ${MAXIMO_DE_PREGUNTAS} preguntas`);

export interface PreguntaConRepaso {
  readonly id: string;
  readonly enunciado: string;
  readonly respuesta: string;
  readonly notaId: string | null;
  readonly habilidadId: string | null;
  /** Instante ISO en que vence. */
  readonly venceEn: string;
  /** Tarjeta de FSRS guardada; null si aún no se responde. */
  readonly estadoFsrs: unknown;
}

export interface RepasoPendiente {
  readonly pregunta: PreguntaConRepaso;
  readonly atrasado: boolean;
}

/** Las preguntas que vencen hoy o antes (fecha local), las atrasadas primero y luego por vencimiento (HU-56, 27). */
export function repasosDeHoy(preguntas: readonly PreguntaConRepaso[], hoy: string): readonly RepasoPendiente[] {
  return preguntas
    .filter((pregunta) => fechaLocal(new Date(pregunta.venceEn)) <= hoy)
    .map((pregunta) => ({ pregunta, atrasado: estaAtrasado(fechaLocal(new Date(pregunta.venceEn)), hoy) }))
    .sort((a, b) => Number(b.atrasado) - Number(a.atrasado) || a.pregunta.venceEn.localeCompare(b.pregunta.venceEn));
}

export interface RespuestaRegistrada {
  readonly habilidadId: string | null;
  readonly fecha: string;
  readonly calificacion: Calificacion;
}

/** Retención de 28 días por habilidad (HU-67) con las respuestas de sus preguntas. */
export function retencionesPorHabilidad(respuestas: readonly RespuestaRegistrada[], hoy: string): ReadonlyMap<string, Retencion> {
  const porHabilidad = new Map<string, { fecha: string; acierto: boolean }[]>();
  for (const respuesta of respuestas) {
    if (respuesta.habilidadId === null) continue;
    const lista = porHabilidad.get(respuesta.habilidadId) ?? [];
    lista.push({ fecha: respuesta.fecha, acierto: esAcierto(respuesta.calificacion) });
    porHabilidad.set(respuesta.habilidadId, lista);
  }
  return new Map([...porHabilidad].map(([habilidadId, repasos]) => [habilidadId, calcularRetencion(repasos, hoy)] as const));
}
