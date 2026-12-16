// Habilidades, conexiones del grafo y % dentro del roadmap (HU-65, 66, 68; ADR 0020). Puro.
import { z } from 'zod';
import { estaEntre } from '@/shared/fechas.ts';
import { redondear } from '../../domain/comunes.ts';

export const NIVEL_PERCIBIDO = { MINIMO: 1, MAXIMO: 5 } as const;

export const esquemaNuevaHabilidad = z.object({
  nombre: z.string().trim().min(1, 'Escribe el nombre de la habilidad').max(80, 'Máximo 80 caracteres'),
  nivelPercibido: z.number().int().min(NIVEL_PERCIBIDO.MINIMO).max(NIVEL_PERCIBIDO.MAXIMO),
  enRoadmap: z.boolean(),
});
export type NuevaHabilidad = z.infer<typeof esquemaNuevaHabilidad>;

/** Lo que guarda un registro de aprendizaje, ya proyectado (`sesion_habilidad`). */
export interface SesionDeHabilidad {
  readonly checkInId: string;
  readonly fecha: string;
  readonly minutos: number;
  readonly dificultad: number | null;
  readonly aprendido: string | null;
  readonly esRepaso: boolean;
  /** Copia de `en_roadmap` al guardar; false = desvío (HU-68). */
  readonly enRoadmap: boolean;
}

export interface Habilidad {
  readonly id: string;
  readonly nombre: string;
  readonly nivelPercibido: number;
  readonly enRoadmap: boolean;
  readonly sesiones: readonly SesionDeHabilidad[];
}

export interface Relacion {
  readonly id: string;
  readonly origenId: string;
  readonly destinoId: string;
}

export const ERRORES_DE_CONEXION = {
  MISMA: 'Una habilidad no se puede conectar consigo misma',
  REPETIDA: 'Esa conexión ya existe',
  CICLO: 'Esa conexión haría un ciclo en tu mapa',
} as const;

/** ¿Se llega de `desde` a `hasta` siguiendo las flechas? */
function hayCamino(relaciones: readonly Pick<Relacion, 'origenId' | 'destinoId'>[], desde: string, hasta: string): boolean {
  const pendientes = [desde];
  const vistos = new Set<string>();
  while (pendientes.length > 0) {
    const actual = pendientes.pop();
    if (actual === undefined || vistos.has(actual)) continue;
    if (actual === hasta) return true;
    vistos.add(actual);
    pendientes.push(...relaciones.filter((relacion) => relacion.origenId === actual).map((relacion) => relacion.destinoId));
  }
  return false;
}

/** Error de la conexión origen → destino (HU-66), o null si se puede crear. */
export function validarConexion(relaciones: readonly Pick<Relacion, 'origenId' | 'destinoId'>[], origenId: string, destinoId: string): string | null {
  if (origenId === destinoId) return ERRORES_DE_CONEXION.MISMA;
  if (relaciones.some((relacion) => relacion.origenId === origenId && relacion.destinoId === destinoId)) return ERRORES_DE_CONEXION.REPETIDA;
  if (hayCamino(relaciones, destinoId, origenId)) return ERRORES_DE_CONEXION.CICLO;
  return null;
}

/**
 * Niveles del mapa para la lista del celular (HU-66): nivel 0 sin flechas que lleguen; cada habilidad va un
 * nivel después de la más profunda que la precede. Dentro de un nivel, por nombre.
 */
export function nivelesDelGrafo<H extends Pick<Habilidad, 'id' | 'nombre'>>(
  habilidades: readonly H[],
  relaciones: readonly Pick<Relacion, 'origenId' | 'destinoId'>[],
): readonly (readonly H[])[] {
  const ids = new Set(habilidades.map((habilidad) => habilidad.id));
  const validas = relaciones.filter((relacion) => ids.has(relacion.origenId) && ids.has(relacion.destinoId));
  const nivelDe = new Map<string, number>();
  const calcular = (id: string, enCamino: ReadonlySet<string>): number => {
    const conocido = nivelDe.get(id);
    if (conocido !== undefined) return conocido;
    const previos = validas.filter((relacion) => relacion.destinoId === id && !enCamino.has(relacion.origenId));
    const nivel = previos.length === 0 ? 0 : 1 + Math.max(...previos.map((relacion) => calcular(relacion.origenId, new Set([...enCamino, id]))));
    nivelDe.set(id, nivel);
    return nivel;
  };
  const niveles: H[][] = [];
  for (const habilidad of habilidades) {
    const nivel = calcular(habilidad.id, new Set());
    (niveles[nivel] ??= []).push(habilidad);
  }
  return niveles.filter((nivel) => nivel !== undefined).map((nivel) => [...nivel].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')));
}

export interface TiempoEnRoadmap {
  readonly minutos: number;
  readonly minutosEnRoadmap: number;
  /** % entero; null sin minutos. */
  readonly porcentaje: number | null;
}

/** % del tiempo dentro del roadmap entre dos fechas incluidas (HU-68). */
export function tiempoEnRoadmap(sesiones: readonly Pick<SesionDeHabilidad, 'fecha' | 'minutos' | 'enRoadmap'>[], desde: string, hasta: string): TiempoEnRoadmap {
  const delPeriodo = sesiones.filter((sesion) => estaEntre(sesion.fecha, desde, hasta));
  const minutos = delPeriodo.reduce((total, sesion) => total + sesion.minutos, 0);
  const minutosEnRoadmap = delPeriodo.filter((sesion) => sesion.enRoadmap).reduce((total, sesion) => total + sesion.minutos, 0);
  return { minutos, minutosEnRoadmap, porcentaje: minutos === 0 ? null : redondear((minutosEnRoadmap / minutos) * 100) };
}
