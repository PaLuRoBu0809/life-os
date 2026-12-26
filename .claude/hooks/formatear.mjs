#!/usr/bin/env node
// .claude/hooks/formatear.mjs — PostToolUse (Edit|Write|MultiEdit): formatea y corrige el archivo tocado.
// Prettier + ESLint --fix en app/; deno fmt + deno lint en supabase/functions/. exit 2 devuelve a Claude lo que quedó.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const win = process.platform === 'win32';
let entrada = {};
try { entrada = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { /* sin entrada */ }
const destino = entrada.tool_input?.file_path;
if (!destino) process.exit(0);
const absoluto = path.resolve(root, destino);
const relativo = path.relative(root, absoluto).split(path.sep).join('/');
if (relativo.startsWith('..') || !existsSync(absoluto)) process.exit(0);

const correr = (cmd, args, cwd) => {
  const r = win
    ? spawnSync([cmd, ...args].map((a) => `"${a}"`).join(' '), { cwd, encoding: 'utf8', shell: true, timeout: 60_000 })
    : spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout: 60_000 });
  return { ok: r.status === 0, out: `${r.stdout ?? ''}${r.stderr ?? ''}`.replaceAll(/\u001b\[[0-9;]*m/g, '') };
};
const hay = (cmd) => (win ? spawnSync(`where ${cmd}`, { shell: true }) : spawnSync('which', [cmd])).status === 0;

const problemas = [];
if (relativo.startsWith('app/') && /\.(tsx?|jsx?|json|md|css)$/.test(relativo)) {
  const app = path.join(root, 'app');
  if (!existsSync(path.join(app, 'node_modules'))) process.exit(0); // antes de `npm ci`
  const enApp = path.relative(app, absoluto);
  correr('npx', ['--no-install', 'prettier', '--write', '--log-level', 'warn', enApp], app);
  if (/\.(tsx?|jsx?)$/.test(relativo)) {
    const lint = correr('npx', ['--no-install', 'eslint', '--fix', '--max-warnings', '0', enApp], app);
    if (!lint.ok) problemas.push(`ESLint en ${relativo}:\n${lint.out.trim().split('\n').slice(-25).join('\n')}`);
  }
} else if (/^supabase\/functions\/.+\.ts$/.test(relativo) && hay('deno')) {
  correr('deno', ['fmt', '--quiet', relativo], root);
  const lint = correr('deno', ['lint', '--quiet', relativo], root);
  if (!lint.ok) problemas.push(`deno lint en ${relativo}:\n${lint.out.trim().split('\n').slice(-25).join('\n')}`);
}

if (problemas.length) {
  process.stderr.write(`El archivo quedó con errores de lint; corrígelos ahora:\n\n${problemas.join('\n\n')}\n`);
  process.exit(2);
}
process.exit(0);
