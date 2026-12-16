// Libros y sesiones de lectura (HU-30, 31, 69). Puro.
import { z } from 'zod';

export const MAXIMO_DE_CITAS = 10;

export const esquemaNuevoLibro = z.object({
  titulo: z.string().trim().min(1, 'Escribe el título').max(200, 'Máximo 200 caracteres'),
  autor: z.string().trim().max(120, 'Máximo 120 caracteres').optional(),
  paginasTotal: z.number({ error: 'Escribe cuántas páginas tiene' }).int('Usa un número entero').min(1, 'Al menos 1 página').max(10000, 'Máximo 10 000 páginas'),
});
export type NuevoLibro = z.infer<typeof esquemaNuevoLibro>;

/** Una sesión de lectura tal como la proyecta `sesion_lectura` (fecha local del check-in). */
export interface SesionDeLibro {
  readonly checkInId: string;
  readonly fecha: string;
  readonly minutos: number;
  readonly paginaFinal: number;
  readonly capitulo: string | null;
  readonly ideaClave: string | null;
  readonly comoLoAplico: string | null;
  readonly citas: readonly string[];
}

export interface Libro {
  readonly id: string;
  readonly titulo: string;
  readonly autor: string | null;
  readonly paginasTotal: number;
  readonly terminadoEn: string | null;
  /** De más antigua a más reciente. */
  readonly sesiones: readonly SesionDeLibro[];
}
