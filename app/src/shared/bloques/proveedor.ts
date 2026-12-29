import { NOMBRE_AREA, type AreaConBloques } from '../areas/areas';
import type { EstadoBloque, Tramo } from './bloque';

/** Un bloque como lo ven Hoy y las secciones, en minutos desde la medianoche de `fecha`. */
export type BloqueDelDia = Tramo & {
  readonly id: string;
  readonly fecha: string;
  readonly area: AreaConBloques;
  readonly estado: EstadoBloque;
  readonly titulo: string | null;
  readonly objetoTipo: string | null;
  readonly objetoId: string | null;
  /** Texto corto que escribió la sección al cerrar: "6 de 6 ejercicios". */
  readonly resumen: string | null;
  /** Texto un poco más largo, para el resumen de la noche. */
  readonly detalle: string | null;
  /** Tiempo real, si la sección lo midió. */
  readonly minutos: number | null;
  /** Se marcó "No lo hice": no es lo mismo que olvidar cerrarlo. */
  readonly noHecho: boolean;
  /** Falso si se registró aparte, sin haberlo planeado. */
  readonly delPlan: boolean;
};

export const tituloDe = ({ titulo, area }: BloqueDelDia): string => titulo ?? NOMBRE_AREA[area];

/** Orden en que se ofrecen (HU-HOY-04). La rutina va primero porque el ciclo ya la fijó para hoy. */
export const PRIORIDAD = { rutina: 0, tarea: 1, tema: 2, lectura: 3 } as const;

/** Algo que una sección propone para hoy. Solo se vuelve bloque si la persona acepta. */
export type Sugerencia = {
  readonly id: string;
  readonly area: AreaConBloques;
  readonly titulo: string;
  readonly minutos: number;
  /** Hora de costumbre, en minutos. Sin ella, va al comienzo del hueco. */
  readonly inicio?: number;
  /** Una línea: por qué se propone. */
  readonly motivo: string;
  readonly prioridad: (typeof PRIORIDAD)[keyof typeof PRIORIDAD];
  readonly objeto?: {
    readonly tipo: 'rutina' | 'sesion_gym' | 'tarea' | 'tema' | 'libro';
    readonly id: string;
  };
};

export type ContextoDelDia = {
  readonly fecha: string;
  readonly bloques: readonly BloqueDelDia[];
};

/** Lo que cada sección le da a Hoy (docs/arquitectura.md). Hoy no sabe de series ni de páginas. */
export type ProveedorDeBloques = {
  readonly area: AreaConBloques;
  /** Pantalla que abre al tocar el bloque, abierto o cerrado. */
  readonly rutaDeHerramienta: (bloque: BloqueDelDia) => string;
  /** Lo que se hizo fuera del plan se detalla en su herramienta (HU-HOY-12). */
  readonly registraEnSuHerramienta?: boolean;
  readonly sugerir?: (contexto: ContextoDelDia) => Promise<readonly Sugerencia[]>;
};

const proveedores = new Map<AreaConBloques, ProveedorDeBloques>();

/** Lo llama cada sección al abrir la app. */
export const registrarProveedor = (proveedor: ProveedorDeBloques): void =>
  void proveedores.set(proveedor.area, proveedor);

export const seRegistraEnSuHerramienta = (area: AreaConBloques): boolean =>
  proveedores.get(area)?.registraEnSuHerramienta === true;

/** Todo lo que proponen las secciones, en orden de prioridad. */
export async function pedirSugerencias(contexto: ContextoDelDia): Promise<readonly Sugerencia[]> {
  const listas = await Promise.all(
    [...proveedores.values()].map(async ({ sugerir }) => (await sugerir?.(contexto)) ?? []),
  );
  return listas.flat().sort((a, b) => a.prioridad - b.prioridad);
}

/** Sin sección todavía, el bloque se cierra en su pantalla simple (decisión R1-2). */
export const rutaDeBloque = (bloque: BloqueDelDia): string =>
  proveedores.get(bloque.area)?.rutaDeHerramienta(bloque) ?? `/bloque/${bloque.id}`;
