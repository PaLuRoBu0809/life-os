/* global it, expect */
const { readdirSync, readFileSync } = require('node:fs');
const path = require('node:path');

const { TABLAS } = require('../datos/esquema');

// En JavaScript porque lee archivos: los tipos de Node no se cargan en la app.
const SUPABASE = path.resolve(__dirname, '../../../../supabase');
const leer = (...ruta) => readFileSync(path.join(SUPABASE, ...ruta), 'utf8');

it('cada tabla local está en lo que baja PowerSync, filtrada por dueño', () => {
  const bajan = [...leer('powersync', 'sync-config.yaml').matchAll(/- SELECT \* FROM (\w+) (.+)/g)];
  expect(bajan.map(([, tabla]) => tabla).sort()).toEqual([...TABLAS].sort());
  for (const [, , filtro] of bajan) expect(filtro.trim()).toBe('WHERE user_id = auth.user_id()');
});

it('cada tabla local está en la publicación de Postgres', () => {
  const migraciones = readdirSync(path.join(SUPABASE, 'migrations'))
    .map((archivo) => leer('migrations', archivo))
    .join('\n');
  const publicadas = [...migraciones.matchAll(/publication powersync (?:for|add) table([^;]+);/g)]
    .flatMap(([, tablas]) => [...tablas.matchAll(/public\.(\w+)/g)])
    .map(([, tabla]) => tabla);
  expect(publicadas.sort()).toEqual([...TABLAS].sort());
});
