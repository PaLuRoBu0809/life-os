// Proyectos y su check-in de construcción (HU-62). Puro.
import { z } from 'zod';
import type { AcercaMeta } from './tipo.ts';

export const ESTADOS_DE_PROYECTO = { ACTIVO: 'ACTIVO', PAUSADO: 'PAUSADO', TERMINADO: 'TERMINADO' } as const;
export type EstadoDeProyecto = (typeof ESTADOS_DE_PROYECTO)[keyof typeof ESTADOS_DE_PROYECTO];

export const esquemaNuevoProyecto = z.object({
  nombre: z.string().trim().min(1, 'Escribe el nombre').max(80, 'Máximo 80 caracteres'),
  areaId: z.uuid({ error: 'Elige un área' }),
});
export type NuevoProyecto = z.infer<typeof esquemaNuevoProyecto>;

export interface RegistroDeConstruccion {
  readonly checkInId: string;
  readonly fecha: string;
  readonly avance: string | null;
  readonly aprendido: string | null;
  readonly bloqueos: string | null;
  readonly siguientePaso: string | null;
  readonly horasProfundas: number;
  readonly acercaMeta: AcercaMeta | null;
  readonly porQue: string | null;
}

export interface Proyecto {
  readonly id: string;
  readonly areaId: string;
  readonly nombre: string;
  readonly estado: EstadoDeProyecto;
  readonly okrId: string | null;
  /** De más antiguo a más reciente. */
  readonly registros: readonly RegistroDeConstruccion[];
}

const masReciente = (registros: readonly RegistroDeConstruccion[]): readonly RegistroDeConstruccion[] => [...registros].sort((a, b) => b.fecha.localeCompare(a.fecha));

/** HU-62: el último "siguiente paso" escrito. */
export const ultimoSiguientePaso = (registros: readonly RegistroDeConstruccion[]): RegistroDeConstruccion | null =>
  masReciente(registros).find((registro) => registro.siguientePaso !== null) ?? null;

/** HU-62: bloqueos abiertos = los del registro más reciente (si el último no tiene, ya no hay bloqueos). */
export function bloqueosAbiertos(registros: readonly RegistroDeConstruccion[]): string | null {
  const [ultimo] = masReciente(registros);
  return ultimo?.bloqueos ?? null;
}
