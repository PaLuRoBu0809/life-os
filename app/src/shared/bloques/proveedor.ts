import type { AreaConBloques } from '../areas/areas';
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
};

/** Lo que cada sección le da a Hoy (docs/arquitectura.md). Hoy no sabe de series ni de páginas. */
export type ProveedorDeBloques = {
  readonly area: AreaConBloques;
  /** Pantalla que abre al tocar el bloque, abierto o cerrado. */
  readonly rutaDeHerramienta: (bloque: BloqueDelDia) => string;
};

const proveedores = new Map<AreaConBloques, ProveedorDeBloques>();

/** Lo llama cada sección al abrir la app. */
export const registrarProveedor = (proveedor: ProveedorDeBloques): void =>
  void proveedores.set(proveedor.area, proveedor);

/** Sin sección todavía, el bloque se cierra en su pantalla simple (decisión R1-2). */
export const rutaDeBloque = (bloque: BloqueDelDia): string =>
  proveedores.get(bloque.area)?.rutaDeHerramienta(bloque) ?? `/bloque/${bloque.id}`;
