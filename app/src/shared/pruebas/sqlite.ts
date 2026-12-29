import type { Base } from '../datos/base';
import { ESQUEMA } from '../datos/esquema';

type ConSqlite = { readonly abrirSqliteDePrueba?: (esquema: unknown, archivo: string) => Base };

/** Abre un SQLite real. La prueba necesita `@jest-environment ./src/shared/pruebas/entorno-sqlite.js`. */
export function abrirDePrueba(archivo: string): Base {
  const { abrirSqliteDePrueba } = globalThis as ConSqlite;
  if (!abrirSqliteDePrueba) throw new Error('Falta el entorno entorno-sqlite.js en esta prueba.');
  return abrirSqliteDePrueba(ESQUEMA, archivo);
}
