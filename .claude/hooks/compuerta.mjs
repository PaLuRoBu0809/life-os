#!/usr/bin/env node
// .claude/hooks/compuerta.mjs — hook Stop de Life OS: al terminar un cambio corre las reglas y las pruebas del área tocada.
// exit 2 no deja terminar y le devuelve las fallas a Claude; con avisos sale 0 y los muestra al usuario.
// Basado en la compuerta de WEVEH (Isaac Cano y Pablo Rodríguez).
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { crearGit, revisarCambios } from '../../scripts/calidad/revisar.mjs';

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const win = process.platform === 'win32';
const git = crearGit(root);
const MAX_INTENTOS = 2;
const TOCA_WEB = /^web\/(src\/|package(-lock)?\.json$|tsconfig[\w.]*\.json$|vite\.config\.\w+$|eslint\.config\.\w+$|vitest\.config\.\w+$)/;
const TOCA_APP = /^(app\/(src\/|app\/|package(-lock)?\.json$|tsconfig[\w.]*\.json$|app\.(json|config\.\w+)$|eslint\.config\.\w+$|jest\.config\.\w+$|babel\.config\.\w+$|tailwind\.config\.\w+$)|contracts\/vectores-)/;
const FUNCION = /^supabase\/functions\/([\w-]+)\//;

// Pausa explícita (por ejemplo, mientras varios agentes editan en paralelo).
if (existsSync(path.join(root, '.claude', '.compuerta-pausa'))) {
  console.log(JSON.stringify({ systemMessage: 'Verificación de Life OS en pausa (.claude/.compuerta-pausa). Bórralo para volver a verificar.' }));
  process.exit(0);
}

// ---------- 1. Reglas sobre lo que cambió desde el último commit ----------
let resultado;
try {
  resultado = revisarCambios({ root });
} catch (e) {
  console.log(JSON.stringify({ systemMessage: `La compuerta no pudo leer git: ${String(e.message).split('\n')[0]}` }));
  process.exit(0);
}
const { archivos, fallas, avisos } = resultado;
if (archivos.length === 0) process.exit(0); // turno de solo lectura

// ---------- 2. Huella del estado: no repetir lo ya verificado ----------
const h = createHash('sha1').update(git('status', '--porcelain=v1', '-uall'));
try { h.update(git('diff', 'HEAD')); } catch { /* repo sin commits */ }
for (const f of git('ls-files', '-o', '--exclude-standard').split('\n').filter(Boolean)) {
  const p = path.join(root, f);
  if (existsSync(p) && statSync(p).isFile() && statSync(p).size < 1_000_000) h.update(readFileSync(p));
}
const huella = h.digest('hex');
const archivoEstado = path.join(root, '.claude', '.compuerta.json'); // va en .gitignore
let previo = {};
try { previo = JSON.parse(readFileSync(archivoEstado, 'utf8')); } catch { /* primera vez */ }
if (previo.huella === huella && (previo.ok || previo.intentos >= MAX_INTENTOS)) process.exit(0);
const intentos = previo.huella === huella ? previo.intentos : 0;

// ---------- 3. Pruebas del área tocada ----------
const sinAnsi = (s) => s.replaceAll(/\u001b\[[0-9;]*m/g, '');
const correr = (nombre, cmd, args, cwd) =>
  new Promise((listo) => {
    const opts = { cwd, env: { ...process.env, CI: '1' } };
    const p = win ? spawn([cmd, ...args].join(' '), { ...opts, shell: true }) : spawn(cmd, args, opts);
    let out = '';
    const juntar = (d) => { out = (out + d).slice(-200_000); };
    p.stdout.on('data', juntar);
    p.stderr.on('data', juntar);
    p.on('error', (e) => listo({ nombre, ok: false, out: String(e) }));
    p.on('close', (code) => listo({ nombre, ok: code === 0, out: sinAnsi(out) }));
  });
const existeComando = (cmd) =>
  (win ? spawnSync(`where ${cmd}`, { stdio: 'ignore', shell: true }) : spawnSync('which', [cmd], { stdio: 'ignore' })).status === 0;

const tareas = [];
if (archivos.some((f) => TOCA_APP.test(f))) {
  const a = path.join(root, 'app');
  if (!existsSync(path.join(a, 'package.json'))) {
    // Antes de R0.2 no hay app: nada que correr.
  } else if (!existsSync(path.join(a, 'node_modules'))) {
    avisos.push('app/node_modules no existe: corre `npm ci` en app/. No corrí lint, typecheck ni pruebas.');
  } else {
    // En serie para no agotar la memoria: lint, tsc y jest.
    tareas.push((async () => [
      await correr('app lint', 'npm', ['run', 'lint'], a),
      await correr('app typecheck', 'npm', ['run', 'typecheck'], a),
      await correr('app test', 'npm', ['test', '--', '--ci', '--passWithNoTests'], a),
    ])());
  }
}
if (archivos.some((f) => TOCA_WEB.test(f))) {
  const w = path.join(root, 'web');
  if (!existsSync(path.join(w, 'package.json'))) {
    // Antes de R0.2 no hay proyecto web: nada que correr.
  } else if (!existsSync(path.join(w, 'node_modules'))) {
    avisos.push('web/node_modules no existe: corre `npm ci` en web/. No corrí lint, typecheck ni pruebas.');
  } else {
    // En serie: lint, tsc y vitest en paralelo agotan la memoria en equipos modestos.
    tareas.push((async () => [
      await correr('web lint', 'npm', ['run', 'lint'], w),
      await correr('web typecheck', 'npm', ['run', 'typecheck'], w),
      await correr('web test', 'npm', ['test', '--', '--run'], w),
    ])());
  }
}
const funciones = [...new Set(archivos.map((f) => FUNCION.exec(f)?.[1]).filter((n) => n && n !== '_shared'))];
if (archivos.some((f) => f.startsWith('supabase/functions/_shared/'))) {
  // Un cambio en _shared puede romper cualquier función: revisarlas todas.
  const dir = path.join(root, 'supabase', 'functions');
  for (const n of git('ls-files', '-o', '-c', '--exclude-standard', 'supabase/functions').split('\n')) {
    const m = FUNCION.exec(n)?.[1];
    if (m && m !== '_shared' && existsSync(path.join(dir, m, 'index.ts'))) funciones.push(m);
  }
}
const unicas = [...new Set(funciones)].filter((n) => existsSync(path.join(root, 'supabase', 'functions', n, 'index.ts')));
if (unicas.length) {
  if (existeComando('deno')) {
    for (const n of unicas) tareas.push(correr(`deno check ${n}`, 'deno', ['check', `supabase/functions/${n}/index.ts`], root));
  } else avisos.push('Deno no está instalado: no revisé los tipos de las Edge Functions.');
}

for (const r of (await Promise.all(tareas)).flat()) {
  if (r.ok) continue;
  const lineas = r.out.split('\n');
  const clave = lineas.filter((l) => /error|ERROR|FAIL|✗|×|TS\d{4}/.test(l));
  fallas.push(`${r.nombre} falló:\n${(clave.length ? clave : lineas).slice(-30).join('\n')}`);
}

// ---------- 4. Resultado ----------
const ok = fallas.length === 0;
writeFileSync(archivoEstado, JSON.stringify({ huella, ok, intentos: ok ? 0 : intentos + 1 }));
const textoAvisos = avisos.length ? `\n\nAvisos:\n- ${avisos.join('\n- ')}` : '';
if (!ok) {
  const nota = intentos + 1 >= MAX_INTENTOS
    ? '\n(Es el segundo intento con este mismo código: si no se puede arreglar, díselo al usuario.)'
    : '';
  process.stderr.write(`Verificación de Life OS no pasó:\n\n- ${fallas.join('\n\n- ')}${textoAvisos}${nota}\n`);
  process.exit(2);
}
if (avisos.length) console.log(JSON.stringify({ systemMessage: `Avisos de Life OS:\n- ${avisos.join('\n- ')}` }));
process.exit(0);
