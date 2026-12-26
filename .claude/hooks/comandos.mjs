#!/usr/bin/env node
// .claude/hooks/comandos.mjs — PreToolUse (Bash|PowerShell): bloquea comandos peligrosos o que solo debe correr la CI.
import { readFileSync } from 'node:fs';

let entrada = {};
try { entrada = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { /* sin entrada */ }
const cmd = String(entrada.tool_input?.command ?? '');
if (!cmd.trim()) process.exit(0);

const REGLAS = [
  [/\bgit\s+push\b[^\n]*(\s--force\b|\s-f\b|\s--force-with-lease\b)[^\n]*\b(main|master)\b|\bgit\s+push\b[^\n]*\b(main|master)\b[^\n]*(\s--force\b|\s-f\b)/,
    'push forzado a main. Nunca se reescribe la historia de main.'],
  [/\bgit\s+push\b[^\n]*\borigin\s+(main|master)\b/,
    'push directo a main. Abre un PR desde dev/<tema>.'],
  [/\bgit\s+reset\s+--hard\s+origin\b/, 'reset --hard contra el remoto: perderías trabajo sin commit. Pídeselo al usuario.'],
  [/\bsupabase\s+db\s+reset\b[^\n]*--linked\b/, 'db reset contra el proyecto enlazado (borraría datos reales). Solo en local.'],
  [/\bsupabase\s+db\s+push\b(?![^\n]*--dry-run)/, 'db push a un proyecto remoto: lo hace el workflow migraciones.yml con aprobación.'],
  [/\beas\s+submit\b/, 'eas submit: la publicación la hace el workflow release.yml.'],
  [/\beas\s+build\b[^\n]*--profile\s+production\b/, 'build de producción: la hace el workflow release.yml.'],
  [/\brm\s+-[a-zA-Z]*r[a-zA-Z]*f?\s+(\/|~|\$HOME|\.\.)(\s|\/|$)/, 'rm -rf sobre una ruta fuera del repositorio.'],
  [/\bnpm\s+(i|install)\b[^\n]*\b(react-native|expo-[\w-]+|react-native-[\w-]+)\b/,
    'usa `npx expo install <paquete>` para paquetes de Expo o React Native: elige la versión compatible con el SDK.'],
];

for (const [re, motivo] of REGLAS) {
  if (re.test(cmd)) {
    process.stderr.write(`Comando bloqueado por Life OS: ${motivo}\n`);
    process.exit(2);
  }
}
process.exit(0);
