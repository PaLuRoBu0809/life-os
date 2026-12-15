// Catálogo de tipos de seguimiento (docs/tipos-de-seguimiento.md, ADR 0011, ADR 0015).
// La lista de claves es la misma que el `check` de `habito.tipo` en la migración `crear_nucleo`.

export const CLAVES_DE_TIPO = [
  'FUERZA',
  'ESTUDIO',
  'LECTURA',
  'PERSONALIZADO',
  'CARDIO',
  'NUTRICION',
  'PROYECTO',
  'HABILIDAD',
  'BIENESTAR',
  'DEJAR',
  'FINANZAS',
] as const;

export type ClaveTipo = (typeof CLAVES_DE_TIPO)[number];

export const RELEASES = { R1A: 'R1a', R1B: 'R1b', R1C: 'R1c', R2: 'R2', APLAZADO: 'Aplazado' } as const;
export type Release = (typeof RELEASES)[keyof typeof RELEASES];

export interface EntradaDelCatalogo {
  readonly clave: ClaveTipo;
  readonly nombre: string;
  readonly release: Release;
}

export const CATALOGO_DE_TIPOS: Readonly<Record<ClaveTipo, EntradaDelCatalogo>> = {
  FUERZA: { clave: 'FUERZA', nombre: 'Fuerza', release: RELEASES.R1A },
  ESTUDIO: { clave: 'ESTUDIO', nombre: 'Estudio', release: RELEASES.APLAZADO },
  LECTURA: { clave: 'LECTURA', nombre: 'Lectura', release: RELEASES.R1B },
  PERSONALIZADO: { clave: 'PERSONALIZADO', nombre: 'Personalizado', release: RELEASES.R1A },
  CARDIO: { clave: 'CARDIO', nombre: 'Cardio', release: RELEASES.R2 },
  NUTRICION: { clave: 'NUTRICION', nombre: 'Nutrición', release: RELEASES.R2 },
  PROYECTO: { clave: 'PROYECTO', nombre: 'Proyecto', release: RELEASES.R1C },
  HABILIDAD: { clave: 'HABILIDAD', nombre: 'Habilidad', release: RELEASES.R1C },
  BIENESTAR: { clave: 'BIENESTAR', nombre: 'Bienestar', release: RELEASES.R1B },
  DEJAR: { clave: 'DEJAR', nombre: 'Dejar un hábito', release: RELEASES.APLAZADO },
  FINANZAS: { clave: 'FINANZAS', nombre: 'Finanzas', release: RELEASES.APLAZADO },
};

export const esClaveTipo = (valor: string): valor is ClaveTipo => (CLAVES_DE_TIPO as readonly string[]).includes(valor);
