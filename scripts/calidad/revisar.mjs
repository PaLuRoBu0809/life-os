#!/usr/bin/env node
// scripts/calidad/revisar.mjs — reglas de estructura sobre un conjunto de cambios.
// Lo usan el hook Stop (cambios sin commit contra HEAD) y la CI (`node scripts/calidad/revisar.mjs origin/main`).
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ARCHIVO_SECRETO, lineasDeDiff, revisarLineas } from './reglas.mjs';

const MIGRACION = /^supabase\/migrations\/\d+_[\w-]+\.sql$/;
// CLAUDE.md §8.9: prompts y lista de modelos exigen evals. Un refactor del cliente HTTP no cuenta.
const IA_EVALUABLE = /^supabase\/functions\/_shared\/ia\/(prompts\/.+|modelos\.ts)$/;
const FUNCION_NUEVA = /^supabase\/functions\/(?!_shared\/)([\w-]+)\/index\.ts$/;
const CODIGO = /^(app\/src|app\/app|web\/src|supabase\/functions)\//;
const ESTADO_HOOK = '.claude/.compuerta.json';
const esc = (s) => s.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

export const crearGit = (root) => (...a) =>
  execFileSync('git', ['-c', 'core.quotepath=off', ...a], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

const leible = (p) => existsSync(p) && statSync(p).isFile() && statSync(p).size < 1_000_000;

function revisarSecretos({ root, archivos }) {
  return archivos
    .filter((f) => ARCHIVO_SECRETO.test(f) && existsSync(path.join(root, f)))
    .map((f) => `${f}: archivo de secretos; no se versiona (agrégalo a .gitignore).`);
}

// Migraciones: una ya versionada no se toca; toda tabla nueva lleva RLS (ADR 0003, RNF-10).
function revisarMigraciones({ root, archivos, existeEnBase }) {
  const fallas = [];
  for (const f of archivos.filter((a) => MIGRACION.test(a))) {
    if (existeEnBase(f)) {
      fallas.push(`${f}: no edites ni borres una migración ya versionada; crea una nueva.`);
      continue;
    }
    const p = path.join(root, f);
    if (!leible(p)) continue;
    const sql = readFileSync(p, 'utf8');
    for (const [, tabla] of sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?([\w."]+)/gi)) {
      const rls = new RegExp(
        String.raw`alter\s+table\s+(?:only\s+)?(?:if\s+exists\s+)?${esc(tabla)}\s+enable\s+row\s+level\s+security`,
        'i',
      );
      if (!rls.test(sql)) fallas.push(`${f}: la tabla ${tabla} no tiene ENABLE ROW LEVEL SECURITY.`);
      const nombre = tabla.replace(/^public\./i, '').replaceAll('"', '');
      const politica = new RegExp(String.raw`create\s+policy\s+[\w"]+\s+on\s+(?:public\.)?"?${esc(nombre)}"?`, 'i');
      if (rls.test(sql) && !politica.test(sql)) fallas.push(`${f}: la tabla ${tabla} tiene RLS pero ninguna política (nadie podría leerla).`);
    }
  }
  return fallas;
}

// Claude lee el esquema por MCP (ADR 0021): toda tabla nueva lleva COMMENT ON TABLE.
function avisosComentarios({ root, archivos, existeEnBase }) {
  const avisos = [];
  for (const f of archivos.filter((a) => MIGRACION.test(a) && !existeEnBase(a))) {
    const p = path.join(root, f);
    if (!leible(p)) continue;
    const sql = readFileSync(p, 'utf8');
    for (const [, tabla] of sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?([\w."]+)/gi)) {
      const comentario = new RegExp(String.raw`comment\s+on\s+table\s+${esc(tabla)}\s+is`, 'i');
      if (!comentario.test(sql)) avisos.push(`${f}: la tabla ${tabla} no tiene COMMENT ON TABLE (Claude la lee por MCP, docs/mcp.md).`);
    }
  }
  return avisos;
}

function revisarEvals({ archivos }) {
  const tocaIA = archivos.some((f) => IA_EVALUABLE.test(f));
  if (!tocaIA || archivos.includes('evals/results.md')) return [];
  return ['Cambió un prompt o la lista de modelos y evals/results.md no cambió (CLAUDE.md §8.9). Corre los evals y anótalos.'];
}

function avisosSdd({ archivos, existeEnBase }) {
  const avisos = [];
  const codigoNuevo = archivos.some((f) => CODIGO.test(f) && !existeEnBase(f));
  if (codigoNuevo && !archivos.includes('docs/tareas.md')) avisos.push('Hay código nuevo y docs/tareas.md no cambió.');
  const funcionNueva = archivos.some((f) => FUNCION_NUEVA.test(f) && !existeEnBase(f));
  if (funcionNueva && !archivos.includes('docs/funciones.md')) avisos.push('Hay una Edge Function nueva y docs/funciones.md no cambió.');
  const migracionNueva = archivos.some((f) => MIGRACION.test(f) && !existeEnBase(f));
  if (migracionNueva && !archivos.includes('docs/datos.md')) avisos.push('Hay una migración nueva y docs/datos.md no cambió.');
  return avisos;
}

// local: cambios sin commit (incluye archivos nuevos) contra HEAD. Si no, lo commiteado desde la base.
export function revisarCambios({ root, base = 'HEAD', local = true }) {
  const git = crearGit(root);
  let tieneHead = true;
  try { git('rev-parse', '--verify', 'HEAD'); } catch { tieneHead = false; }
  const ref = !tieneHead ? null : local ? 'HEAD' : git('merge-base', base, 'HEAD').trim();

  const sinRastrear = local ? git('ls-files', '-o', '--exclude-standard').split('\n').filter(Boolean) : [];
  const rastreados = ref ? git('diff', '--no-renames', '--name-only', ref).split('\n').filter(Boolean) : git('ls-files').split('\n').filter(Boolean);
  const archivos = [...new Set([...rastreados, ...sinRastrear])].filter((f) => f !== ESTADO_HOOK);

  const lineas = ref ? lineasDeDiff(git('diff', '--no-renames', '-U0', ref)) : [];
  const completos = ref ? sinRastrear : archivos;
  for (const f of completos) {
    const p = path.join(root, f);
    if (leible(p)) readFileSync(p, 'utf8').split('\n').forEach((t) => lineas.push({ f, t }));
  }

  const existeEnBase = (f) => {
    if (!ref) return false;
    try { git('cat-file', '-e', `${ref}:${f}`); return true; } catch { return false; }
  };
  const contexto = { root, archivos, lineas, existeEnBase };
  const deTexto = revisarLineas(lineas);
  const fallas = [...deTexto.fallas, ...revisarSecretos(contexto), ...revisarMigraciones(contexto), ...revisarEvals(contexto)];
  const avisos = [...deTexto.avisos, ...avisosSdd(contexto), ...avisosComentarios(contexto)];
  return { archivos, fallas, avisos };
}

// Uso desde la CI: node scripts/calidad/revisar.mjs [base]
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const root = crearGit(process.cwd())('rev-parse', '--show-toplevel').trim();
  const base = process.argv[2] ?? 'origin/main';
  let resultado;
  try {
    resultado = revisarCambios({ root, base, local: false });
  } catch (e) {
    console.log(`::error::No pude comparar contra ${base}: ${String(e.stderr ?? e.message).trim()}`);
    process.exit(1);
  }
  const { archivos, fallas, avisos } = resultado;
  console.log(`Revisados ${archivos.length} archivos cambiados contra ${base}.`);
  for (const a of avisos) console.log(`::warning::${a}`);
  for (const f of fallas) console.log(`::error::${f}`);
  if (fallas.length) process.exit(1);
  console.log('Reglas de Life OS: sin fallas.');
}
