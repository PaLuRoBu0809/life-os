// Áreas (HU-14, spec 003). Una área nunca termina: Salud, Negocio, Mente…
import { z } from 'zod';

export const ICONOS_DE_AREA = ['SALUD', 'FUERZA', 'LECTURA', 'MENTE', 'PROYECTO', 'ESTUDIO', 'DINERO', 'CORAZON'] as const;
export type IconoDeArea = (typeof ICONOS_DE_AREA)[number];

export const COLORES_DE_AREA = ['VERDE', 'AZUL', 'NARANJA', 'MORADO', 'ROSA', 'AMARILLO'] as const;
export type ColorDeArea = (typeof COLORES_DE_AREA)[number];

export const LARGO_MAXIMO_NOMBRE_AREA = 40;

export const esquemaNuevaArea = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'Escribe un nombre para el área')
    .max(LARGO_MAXIMO_NOMBRE_AREA, `Máximo ${LARGO_MAXIMO_NOMBRE_AREA} caracteres`),
  icono: z.enum(ICONOS_DE_AREA),
  color: z.enum(COLORES_DE_AREA),
});

export type NuevaArea = z.infer<typeof esquemaNuevaArea>;

export interface Area extends NuevaArea {
  readonly id: string;
}

export const AREA_POR_DEFECTO: NuevaArea = { nombre: '', icono: 'SALUD', color: 'VERDE' };

/** La base guarda texto libre: si llega un valor desconocido se usa el de por defecto. */
export const leerIcono = (valor: string | null): IconoDeArea =>
  ICONOS_DE_AREA.find((icono) => icono === valor) ?? AREA_POR_DEFECTO.icono;

export const leerColor = (valor: string | null): ColorDeArea =>
  COLORES_DE_AREA.find((color) => color === valor) ?? AREA_POR_DEFECTO.color;
