// scripts/calidad/reglas.mjs — reglas de texto compartidas por los hooks de Claude Code y la CI.
// Para añadir una regla que se pueda detectar leyendo las líneas añadidas, agrégala aquí.
// Cada regla: re (qué buscar en la línea), en (en qué archivos), msg, y aviso:true si no bloquea.

const FUERA_DE_DOCS = /^(?!docs\/)(?!specs\/)(?!.*\.md$)(?!\.env\.example$)(?!scripts\/calidad\/)/;

export const REGLAS = [
  // Secretos (CLAUDE.md §7, RNF-11)
  {
    re: /(sk-or-v1-[A-Za-z0-9]{10,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.|service_role_key\s*[=:]\s*\S{20,}|VAPID_PRIVATE_KEY\s*[=:]\s*['"]?[A-Za-z0-9_-]{20,})/,
    en: FUERA_DE_DOCS,
    msg: 'Parece una llave o un token dentro del código. Los secretos van en variables de entorno de Supabase.',
  },
  // Dominio puro (CLAUDE.md §7, arquitectura.md)
  {
    re: /^\s*import\b.*from\s+['"](react|react-dom|@supabase\/[\w-]+|@tanstack\/[\w-]+)['"]/,
    en: /^web\/src\/features\/.+\/domain\/.+\.(ts|tsx)$/,
    msg: 'Un archivo de domain no puede importar React, Supabase ni TanStack: el dominio es TypeScript puro.',
  },
  {
    re: /\bfetch\s*\(/,
    en: /^web\/src\/features\/.+\/domain\/.+\.(ts|tsx)$/,
    msg: 'Un archivo de domain no hace llamadas de red.',
  },
  // La IA solo se llama desde las Edge Functions (CLAUDE.md §8.2)
  {
    re: /openrouter\.ai/,
    en: /^(?!supabase\/functions\/_shared\/ia\/)(?!docs\/)(?!specs\/)(?!.*\.md$)(?!\.env\.example$)(?!scripts\/calidad\/)(?!evals\/)/,
    msg: 'Solo supabase/functions/_shared/ia/ puede llamar a OpenRouter (ADR 0007).',
  },
  // Higiene
  {
    re: /\bconsole\.(log|debug)\(/,
    en: /^web\/src\/.+\.(ts|tsx)$/,
    aviso: true,
    msg: 'console.log en la PWA: quítalo antes del PR.',
  },
  {
    re: /:\s*any\b|as\s+any\b/,
    en: /^web\/src\/.+\.(ts|tsx)$/,
    aviso: true,
    msg: 'Hay un any en TypeScript (RNF-19): tipa el valor o usa unknown.',
  },
];

export function revisarLineas(lineas /* [{ f, t }] */) {
  const fallas = [];
  const avisos = [];
  for (const regla of REGLAS) {
    const hit = lineas.find((n) => regla.en.test(n.f) && regla.re.test(n.t));
    if (hit) (regla.aviso ? avisos : fallas).push(`${hit.f}: ${regla.msg}`);
  }
  return { fallas, avisos };
}

// Convierte la salida de `git diff -U0` en líneas añadidas por archivo.
export function lineasDeDiff(diff) {
  const out = [];
  let f = null;
  for (const l of diff.split('\n')) {
    if (l.startsWith('+++ ')) f = l.startsWith('+++ b/') ? l.slice(6) : null;
    else if (l.startsWith('+') && f) out.push({ f, t: l.slice(1) });
  }
  return out;
}

export const CONVENCIONAL = /^(feat|fix|docs|refactor|test|chore|ci|build|perf|style|revert)(\([\w\-./]+\))?!?: \S.{2,}/;

export const ARCHIVO_SECRETO = /(^|\/)\.env(\.(?!example$|sample$)[\w.-]+)?$|\.(pem|p12|key)$|service-account.*\.json$/i;
