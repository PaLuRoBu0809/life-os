// Planificación con FSRS (HU-56; ADR 0014). `ts-fsrs` es una librería pura: calcula el estado de memoria y la
// próxima fecha de cada pregunta. Sin fuzz para que dos personas vean lo mismo y las pruebas sean estables.
import { createEmptyCard, fsrs, generatorParameters, type Card, type Grade } from 'ts-fsrs';
import { z } from 'zod';
import type { Calificacion } from './repaso.ts';

const planificador = fsrs(generatorParameters({ enable_fuzz: false }));

/** Tarjeta de FSRS como se guarda en `repaso.estado_fsrs` (fechas en ISO). */
const esquemaTarjetaGuardada = z.object({
  due: z.string(),
  stability: z.number(),
  difficulty: z.number(),
  scheduled_days: z.number(),
  reps: z.number(),
  lapses: z.number(),
  learning_steps: z.number(),
  state: z.number(),
  last_review: z.string().optional(),
});
export type TarjetaGuardada = z.infer<typeof esquemaTarjetaGuardada>;

function aTarjeta(estado: unknown, ahora: Date): Card {
  const guardada = esquemaTarjetaGuardada.safeParse(estado).data;
  if (!guardada) return createEmptyCard(ahora);
  const { last_review: ultimoRepaso, ...resto } = guardada;
  return { ...createEmptyCard(ahora), ...resto, due: new Date(guardada.due), ...(ultimoRepaso ? { last_review: new Date(ultimoRepaso) } : {}) } as Card;
}

function aGuardada(tarjeta: Card): TarjetaGuardada {
  return {
    due: tarjeta.due.toISOString(),
    stability: tarjeta.stability,
    difficulty: tarjeta.difficulty,
    scheduled_days: tarjeta.scheduled_days,
    reps: tarjeta.reps,
    lapses: tarjeta.lapses,
    learning_steps: tarjeta.learning_steps,
    state: tarjeta.state,
    ...(tarjeta.last_review ? { last_review: tarjeta.last_review.toISOString() } : {}),
  };
}

export interface ResultadoDeRepaso {
  readonly estado: TarjetaGuardada;
  /** Instante ISO del próximo repaso. */
  readonly venceEn: string;
}

/** Estado nuevo y próxima fecha tras calificar una pregunta (estado null o inválido = pregunta nueva). */
export function calificar(estado: unknown, calificacion: Calificacion, ahora: Date): ResultadoDeRepaso {
  const { card } = planificador.next(aTarjeta(estado, ahora), ahora, calificacion as Grade);
  return { estado: aGuardada(card), venceEn: card.due.toISOString() };
}
