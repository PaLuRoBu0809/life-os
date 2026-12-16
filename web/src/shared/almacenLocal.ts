// Datos que la app guarda en el teléfono (p. ej. la sesión de gimnasio en curso).
// Todas las claves llevan el prefijo para poder borrarlas al cerrar sesión (HU-01, criterio 4).
export const PREFIJO_LOCAL = 'lifeos:';

export const claveLocal = (nombre: string): string => `${PREFIJO_LOCAL}${nombre}`;

export function borrarDatosLocales(almacen: Storage = localStorage): void {
  const claves = Array.from({ length: almacen.length }, (_, indice) => almacen.key(indice)).filter(
    (clave): clave is string => clave?.startsWith(PREFIJO_LOCAL) ?? false,
  );
  for (const clave of claves) almacen.removeItem(clave);
}
