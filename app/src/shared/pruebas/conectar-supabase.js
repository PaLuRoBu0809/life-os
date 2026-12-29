const { execSync } = require('node:child_process');
const path = require('node:path');

/** Carpeta que contiene `supabase/`. Se cambia para probar contra otra instancia local. */
const CARPETA = process.env.SUPABASE_WORKDIR ?? path.resolve(__dirname, '../../../..');

/** Toma la dirección y la llave pública del Supabase local. No se guardan en ningún archivo. */
module.exports = function conectarSupabase() {
  // Dirección de scripts/powersync-local.mjs.
  process.env.POWERSYNC_URL ??= 'http://127.0.0.1:55480';
  if (process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY) return;
  let salida;
  try {
    salida = execSync('npx --yes supabase status -o env', {
      cwd: CARPETA,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    throw new Error('No hay un Supabase local encendido: corre `npx supabase start` en la raíz.');
  }
  const leer = (nombre) => new RegExp(`^${nombre}="?([^"\\r\\n]+)`, 'm').exec(salida)?.[1];
  process.env.SUPABASE_URL = leer('API_URL');
  process.env.SUPABASE_PUBLISHABLE_KEY = leer('PUBLISHABLE_KEY');
  process.env.SUPABASE_BUZON = leer('MAILPIT_URL');
};
