// scripts/calidad/reglas.mjs — reglas de texto compartidas por los hooks de Claude Code y la CI.
// Para añadir una regla que se pueda detectar leyendo las líneas añadidas, agrégala aquí.
// Cada regla: re (qué buscar en la línea), en (en qué archivos), msg, y aviso:true si no bloquea.

const FUERA_DE_DOCS = /^(?!docs\/)(?!specs\/)(?!.*\.md$)(?!\.env\.example$)(?!scripts\/calidad\/)/;
const DOMINIO = /^(app|web)\/src\/features\/.+\/domain\/.+\.(ts|tsx)$/;
const CODIGO_APP = /^(app\/src|app\/app|web\/src)\/.+\.(ts|tsx)$/;

export const REGLAS = [
  // Secretos (CLAUDE.md §7, RNF-11)
  {
    re: /(sk-or-v1-[A-Za-z0-9]{10,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.|service_role_key\s*[=:]\s*\S{20,}|VAPID_PRIVATE_KEY\s*[=:]\s*['"]?[A-Za-z0-9_-]{20,}|GOCSPX-[A-Za-z0-9_-]{20,}|sk-ant-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35})/,
    en: FUERA_DE_DOCS,
    msg: 'Parece una llave o un token dentro del código. Los secretos van en variables de entorno de Supabase.',
  },
  // Dominio puro (CLAUDE.md §5, arquitectura.md)
  {
    re: /^\s*import\b.*from\s+['"](react|react-dom|react-native(?:\/[\w-]+)?|expo(?:-[\w-]+)?(?:\/[\w-]+)?|@expo\/[\w-]+|@supabase\/[\w-]+|@tanstack\/[\w-]+|@op-engineering\/[\w-]+|@powersync\/[\w-]+)['"]/,
    en: DOMINIO,
    msg: 'Un archivo de domain no puede importar React, React Native, Expo, Supabase ni bases de datos: el dominio es TypeScript puro.',
  },
  {
    re: /\bfetch\s*\(/,
    en: DOMINIO,
    msg: 'Un archivo de domain no hace llamadas de red.',
  },
  // Capa de acciones (ADR 0017): la UI no escribe directo en la base
  {
    re: /^\s*import\b.*from\s+['"](expo-sqlite|@supabase\/supabase-js|@powersync\/[\w-]+|@nozbe\/watermelondb|[./@~\w-]*shared\/(datos|supabase)(\/[\w-]+)?)['"]/,
    en: /^app\/src\/features\/.+\/presentation\/.+\.(ts|tsx)$/,
    msg: 'presentation no importa SQLite ni Supabase: usa las acciones y consultas de application/ (ADR 0017).',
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
    en: CODIGO_APP,
    aviso: true,
    msg: 'console.log en la app: quítalo antes del PR.',
  },
  {
    re: /:\s*any\b|as\s+any\b/,
    en: CODIGO_APP,
    aviso: true,
    msg: 'Hay un any en TypeScript (RNF-19): tipa el valor o usa unknown.',
  },
  {
    re: /['"]#[0-9A-Fa-f]{3,8}['"]/,
    en: /^app\/src\/features\/.+\/presentation\/.+\.(ts|tsx)$/,
    aviso: true,
    msg: 'Color suelto en una pantalla: usa un token de app/src/shared/ui/tokens.ts (DR-10).',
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

export const ARCHIVO_SECRETO = /(^|\/)\.env(\.(?!example$|sample$)[\w.-]+)?$|\.(pem|p12|key|keystore|jks)$|service-account.*\.json$|(^|\/)google-services\.json$|(^|\/)credentials\.json$/i;
