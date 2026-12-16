// Notas transversales (HU-73, ADR 0018). Puro.
import { z } from 'zod';

/** Mismos valores que el `check` de `nota.entidad` en la migración `crear_nucleo`. */
export const ENTIDADES_DE_NOTA = {
  CHECK_IN: 'CHECK_IN',
  HABITO: 'HABITO',
  OBJETIVO: 'OBJETIVO',
  HABILIDAD: 'HABILIDAD',
  LIBRO: 'LIBRO',
  PROYECTO: 'PROYECTO',
} as const;
export type EntidadDeNota = (typeof ENTIDADES_DE_NOTA)[keyof typeof ENTIDADES_DE_NOTA];

export const NOMBRE_DE_ENTIDAD: Readonly<Record<EntidadDeNota, string>> = {
  CHECK_IN: 'Registro',
  HABITO: 'Hábito',
  OBJETIVO: 'Meta',
  HABILIDAD: 'Habilidad',
  LIBRO: 'Libro',
  PROYECTO: 'Proyecto',
};

export const MAXIMO_DE_ETIQUETAS = 10;
export const MAXIMO_DEL_TITULO = 200;

export interface Enlace {
  readonly entidad: EntidadDeNota;
  readonly entidadId: string;
}

export const esquemaNota = z
  .object({
    titulo: z.string().trim().max(MAXIMO_DEL_TITULO, `Máximo ${MAXIMO_DEL_TITULO} caracteres`),
    idea: z.string().trim().max(500, 'La idea va en máximo 500 caracteres'),
    cuerpo: z.string().trim().max(20000, 'Máximo 20 000 caracteres'),
    resumen: z.string().trim().max(1000, 'Máximo 1000 caracteres'),
    /** "Explícalo simple" (HU-75): se ve destacado al abrir la nota. */
    explicaloSimple: z.string().trim().max(1000, 'Máximo 1000 caracteres'),
    etiquetas: z.array(z.string()).max(MAXIMO_DE_ETIQUETAS, `Máximo ${MAXIMO_DE_ETIQUETAS} etiquetas`),
  })
  .refine((nota) => nota.titulo !== '' || nota.idea !== '' || nota.cuerpo !== '', { message: 'Escribe al menos la idea', path: ['idea'] });
export type NotaPorGuardar = z.infer<typeof esquemaNota>;

export interface Nota extends NotaPorGuardar {
  readonly id: string;
  /** El tipo de elemento al que se enlazó; se conserva aunque el elemento se borre. */
  readonly entidad: EntidadDeNota | null;
  /** null con `entidad` presente = el elemento se borró: "Sin enlace" (HU-73). */
  readonly entidadId: string | null;
  readonly actualizadoEn: string;
}

const primeraLinea = (texto: string): string => texto.split('\n').map((linea) => linea.trim()).find((linea) => linea !== '') ?? '';

/** Título visible: el escrito o, si está vacío, la primera línea de la idea (o del cuerpo). HU-73. */
export function tituloDeNota(nota: Pick<NotaPorGuardar, 'titulo' | 'idea' | 'cuerpo'>): string {
  const titulo = nota.titulo.trim() || primeraLinea(nota.idea) || primeraLinea(nota.cuerpo);
  return titulo.length > MAXIMO_DEL_TITULO ? `${titulo.slice(0, MAXIMO_DEL_TITULO - 1)}…` : titulo;
}

/** "Lectura, Hábitos , lectura" → ["lectura", "hábitos"]: minúsculas, sin repetidas ni vacías. */
export function leerEtiquetas(texto: string): readonly string[] {
  return [...new Set(texto.split(',').map((etiqueta) => etiqueta.trim().toLowerCase()).filter((etiqueta) => etiqueta !== ''))];
}

export const ESTADOS_DE_ENLACE = { SUELTA: 'SUELTA', ENLAZADA: 'ENLAZADA', SIN_ENLACE: 'SIN_ENLACE' } as const;
export type EstadoDeEnlace = (typeof ESTADOS_DE_ENLACE)[keyof typeof ESTADOS_DE_ENLACE];

export function estadoDeEnlace(nota: Pick<Nota, 'entidad' | 'entidadId'>): EstadoDeEnlace {
  if (nota.entidad === null) return ESTADOS_DE_ENLACE.SUELTA;
  return nota.entidadId === null ? ESTADOS_DE_ENLACE.SIN_ENLACE : ESTADOS_DE_ENLACE.ENLAZADA;
}
