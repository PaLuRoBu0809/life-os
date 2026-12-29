// Fuente única del diseño (docs/diseno.md § Tokens, ADR 0016). `tailwind.config.js` importa este archivo.
// Debe quedar sin imports ni sintaxis que TypeScript tenga que transformar: Node lo lee directamente.

/** `color`: acento. `suave`: fondo. `texto`: letra legible sobre `suave` y sobre blanco. */
export const COLOR_AREA = {
  gimnasio: { color: '#D9480F', suave: '#FBEDE4', texto: '#A23A0C' },
  proyectos: { color: '#3B5BDB', suave: '#E8EDFC', texto: '#2B45B0' },
  aprendizaje: { color: '#7048C8', suave: '#EFE9FA', texto: '#5A35A8' },
  lectura: { color: '#2F8A4F', suave: '#E5F2E9', texto: '#1F6B3A' },
  notas: { color: '#B7791F', suave: '#FBF3E4', texto: '#8A5A10' },
  metas: { color: '#0F766E', suave: '#E3F3F1', texto: '#0B5A54' },
} as const;

/** Una por rutina, en este orden. Después de la última se repiten. */
export const COLOR_RUTINA = [
  '#D9480F',
  '#B5306B',
  '#3B5BDB',
  '#2F8A4F',
  '#7048C8',
  '#0F766E',
  '#B7791F',
] as const;

/** Logotipo de Google: colores fijos de su marca, no cambian con el tema. */
export const COLOR_MARCA_GOOGLE = {
  azul: '#4285F4',
  verde: '#34A853',
  amarillo: '#FBBC05',
  rojo: '#EA4335',
} as const;

/** Eventos leídos de Google Calendar: siempre en gris (DR-04). */
export const COLOR_GOOGLE = { color: '#8A8984', suave: '#ECEAE4', texto: '#4A4945' } as const;

export const COLOR_ESTADO = {
  a_tiempo: { color: '#2F8A4F', suave: '#E6F2EA', texto: '#23693C' },
  en_riesgo: { color: '#D97706', suave: '#FFF1E0', texto: '#8F4700' },
  atrasada: { color: '#C92A2A', suave: '#FBE7E1', texto: '#A23A0C' },
} as const;

const CLARO = {
  tinta: '#17171A',
  'tinta-media': '#4A4945',
  'tinta-suave': '#6B6A66',
  fondo: '#F6F5F2',
  superficie: '#FFFFFF',
  relleno: '#ECEAE4',
  borde: '#E4E2DC',
  separador: '#F1EFEA',
  inactivo: '#8A8984',
  ahora: '#E03131',
  velo: 'rgba(23, 23, 26, 0.3)',
} as const;

/** El MVP sale en claro (RNF-03). El tema oscuro se agrega aquí, con las mismas claves. */
export const TEMAS = { claro: CLARO } as const;

export const COLOR = TEMAS.claro;

/** Tamaño y alto de línea en dp. Nada por debajo de 11. */
export const TIPOGRAFIA = {
  titulo: { tamano: 24, linea: 30 },
  cifra: { tamano: 20, linea: 26 },
  cuerpo: { tamano: 15, linea: 21 },
  secundario: { tamano: 13, linea: 18 },
  etiqueta: { tamano: 11, linea: 15 },
} as const;

/** En Android cada peso de Inter es una fuente aparte. */
export const FUENTE = {
  normal: 'Inter_400Regular',
  media: 'Inter_500Medium',
  semi: 'Inter_600SemiBold',
  negrita: 'Inter_700Bold',
} as const;

export const RADIO = { tarjeta: 14, chip: 10, hoja: 28, pastilla: 999 } as const;

/** Objetivo táctil mínimo en dp (RNF-02). */
export const TACTIL_MINIMO = 44;

/** Sombras de lo que flota sobre la pantalla. */
export const SOMBRA = {
  barra: '0 8px 28px rgba(23, 23, 26, 0.14)',
  boton: '0 8px 20px rgba(23, 23, 26, 0.3)',
} as const;
