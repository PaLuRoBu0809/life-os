import { describe, expect, it } from 'vitest';
import { CATALOGO_DE_TIPOS, CLAVES_DE_TIPO, esClaveTipo } from './claves.ts';

const MIGRACIONES = import.meta.glob<string>('../../../../../supabase/migrations/*_crear_nucleo.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** Claves del `check (tipo in (...))` de habito en la migración que lo define. */
function leerClavesDeLaMigracion(): readonly string[] {
  const [sql] = Object.values(MIGRACIONES);
  if (sql === undefined) throw new Error('No se encontró la migración crear_nucleo');
  const bloque = /tipo text not null check \(tipo in \(([^)]*)\)\)/.exec(sql)?.[1] ?? '';
  return [...bloque.matchAll(/'([A-Z_]+)'/g)].map((coincidencia) => coincidencia[1] ?? '');
}

describe('claves de tipo', () => {
  it('coinciden con el check de habito.tipo en la base de datos', () => {
    expect(leerClavesDeLaMigracion()).toEqual([...CLAVES_DE_TIPO]);
  });

  it('cada clave tiene su entrada en el catálogo', () => {
    for (const clave of CLAVES_DE_TIPO) expect(CATALOGO_DE_TIPOS[clave].clave).toBe(clave);
  });

  it('esClaveTipo distingue claves válidas', () => {
    expect(esClaveTipo('FUERZA')).toBe(true);
    expect(esClaveTipo('fuerza')).toBe(false);
  });
});
