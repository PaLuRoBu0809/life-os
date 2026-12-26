#!/usr/bin/env node
// .claude/hooks/proteger.mjs — PreToolUse (Edit|Write|MultiEdit|NotebookEdit): bloquea escribir archivos protegidos.
// exit 2 bloquea la escritura y le devuelve el motivo a Claude (docs/calidad.md §1).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ARCHIVO_SECRETO } from '../../scripts/calidad/reglas.mjs';
import { crearGit } from '../../scripts/calidad/revisar.mjs';

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
let entrada = {};
try { entrada = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { /* sin entrada */ }
const destino = entrada.tool_input?.file_path ?? entrada.tool_input?.notebook_path;
if (!destino) process.exit(0);

const relativo = path.relative(root, path.resolve(root, destino)).split(path.sep).join('/');
if (relativo.startsWith('..')) process.exit(0); // fuera del repo: no es asunto de este hook

const bloquear = (motivo) => {
  process.stderr.write(`Escritura bloqueada por Life OS (${relativo}): ${motivo}\n`);
  process.exit(2);
};

if (ARCHIVO_SECRETO.test(relativo))
  bloquear('es un archivo de secretos o llaves. Usa variables de entorno; solo .env.example va en el repo.');

const GENERADOS = /^(app\/(android|ios|\.expo|dist|coverage)\/|(.+\/)?node_modules\/|web\/dist\/|supabase\/\.temp\/)/;
if (GENERADOS.test(relativo))
  bloquear('es una carpeta generada. Cambia la configuración (app.json, plugins de Expo) en vez de editar lo generado.');

if (relativo.startsWith('web/') && process.env.LIFEOS_PERMITIR_WEB !== '1')
  bloquear('web/ está congelada desde el ADR 0015. Si el usuario lo pidió, que exporte LIFEOS_PERMITIR_WEB=1.');

if (/^supabase\/migrations\/.+\.sql$/.test(relativo)) {
  const git = crearGit(root);
  let versionada = false;
  try { git('cat-file', '-e', `HEAD:${relativo}`); versionada = true; } catch { /* nueva */ }
  if (versionada) bloquear('es una migración ya versionada. Crea una nueva con `supabase migration new <nombre>`.');
}

if (/^contracts\/vectores-.+\.json$/.test(relativo) && entrada.tool_name === 'Write') {
  // Reescribir un vector completo suele borrar casos: se permite, pero con aviso.
  console.log(JSON.stringify({ systemMessage: `Estás reescribiendo ${relativo}: conserva los casos existentes salvo que la fórmula haya cambiado (sube version_formula).` }));
}
process.exit(0);
