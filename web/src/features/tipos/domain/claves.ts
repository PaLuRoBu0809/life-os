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

/** Releases cuyos tipos ya se pueden elegir en el asistente. Se amplía al abrir cada release. */
export const RELEASES_ABIERTOS: readonly Release[] = [RELEASES.R1A, RELEASES.R1B, RELEASES.R1C];

/** Meta con la que el asistente precarga el paso "Métrica y meta" (HU-07). */
export interface MetaPorDefecto {
  readonly descripcion: string;
  readonly valor: number;
  readonly unidad: string;
}

export interface EntradaDelCatalogo {
  readonly clave: ClaveTipo;
  readonly nombre: string;
  readonly release: Release;
  /** HU-17: lo que la persona ve al elegir el tipo. */
  readonly queRegistra: string;
  readonly queCalcula: string;
  readonly kpiPrincipal: string;
  readonly preguntas: readonly string[];
  readonly metaPorDefecto: MetaPorDefecto;
}

const VECES_POR_SEMANA = (valor: number, unidad = 'veces'): MetaPorDefecto => ({
  descripcion: `${unidad[0]?.toUpperCase() ?? ''}${unidad.slice(1)} por semana`,
  valor,
  unidad,
});

export const CATALOGO_DE_TIPOS: Readonly<Record<ClaveTipo, EntradaDelCatalogo>> = {
  FUERZA: {
    clave: 'FUERZA',
    nombre: 'Fuerza',
    release: RELEASES.R1A,
    queRegistra: 'Rutina, peso, repeticiones y descanso por serie, y el plan de la próxima sesión',
    queCalcula: 'Volumen, 1RM estimado, real contra plan y récords',
    kpiPrincipal: '1RM estimado de 3 ejercicios clave y volumen semanal',
    preguntas: ['¿Cómo te fue y qué aprendiste?', '¿Por qué crees que salió así? ¿Qué ajustas?'],
    metaPorDefecto: VECES_POR_SEMANA(3, 'sesiones'),
  },
  ESTUDIO: {
    clave: 'ESTUDIO',
    nombre: 'Estudio',
    release: RELEASES.APLAZADO,
    queRegistra: 'Materia, tema, minutos de foco y recuerdo libre',
    queCalcula: 'Minutos por materia, % de aciertos y repasos al día',
    kpiPrincipal: '% de aciertos sin apuntes',
    preguntas: ['¿Qué aprendí hoy?'],
    metaPorDefecto: VECES_POR_SEMANA(4, 'sesiones'),
  },
  LECTURA: {
    clave: 'LECTURA',
    nombre: 'Lectura',
    release: RELEASES.R1B,
    queRegistra: 'Libro, minutos, página final, idea clave y cómo la aplicas',
    queCalcula: 'Días leídos de 7, ritmo y fecha estimada',
    kpiPrincipal: 'Días leídos en la semana',
    preguntas: ['Resume en 2 frases sin mirar', '¿Qué idea vas a aplicar?'],
    metaPorDefecto: VECES_POR_SEMANA(5, 'días'),
  },
  PERSONALIZADO: {
    clave: 'PERSONALIZADO',
    nombre: 'Personalizado',
    release: RELEASES.R1A,
    queRegistra: 'Tus propias métricas: número, duración, sí/no, escala, texto o lista',
    queCalcula: '% de cumplimiento y tendencia de cada métrica',
    kpiPrincipal: 'La métrica que marques como principal',
    preguntas: ['¿Cómo te fue y qué aprendiste?'],
    metaPorDefecto: VECES_POR_SEMANA(3),
  },
  CARDIO: {
    clave: 'CARDIO',
    nombre: 'Cardio',
    release: RELEASES.R2,
    queRegistra: 'Actividad, duración, distancia y esfuerzo',
    queCalcula: 'Ritmo medio y minutos o km por semana',
    kpiPrincipal: 'Minutos o km semanales contra la meta',
    preguntas: ['¿Cómo te sentiste?'],
    metaPorDefecto: VECES_POR_SEMANA(3, 'sesiones'),
  },
  NUTRICION: {
    clave: 'NUTRICION',
    nombre: 'Nutrición',
    release: RELEASES.R2,
    queRegistra: 'Peso varias veces por semana y porción por comida',
    queCalcula: 'Promedio semanal de peso y su tendencia',
    kpiPrincipal: 'Promedio semanal de peso según tu fase',
    preguntas: ['¿Cómo te sentiste después?'],
    metaPorDefecto: VECES_POR_SEMANA(3, 'registros'),
  },
  PROYECTO: {
    clave: 'PROYECTO',
    nombre: 'Proyecto',
    release: RELEASES.R1C,
    queRegistra: 'Avance, aprendizaje, bloqueos, siguiente paso y horas profundas',
    queCalcula: 'Indicadores semanales, % del OKR y horas profundas',
    kpiPrincipal: 'Indicadores de avance en verde esta semana',
    preguntas: ['¿Qué hipótesis confirma o refuta?', '¿Qué decisión tomas?'],
    metaPorDefecto: VECES_POR_SEMANA(5, 'días'),
  },
  HABILIDAD: {
    clave: 'HABILIDAD',
    nombre: 'Habilidad',
    release: RELEASES.R1C,
    queRegistra: 'Qué aprendiste, fuente, minutos deliberados y dificultad',
    queCalcula: 'Minutos por semana, retención y % dentro del roadmap',
    kpiPrincipal: 'Retención de las habilidades del roadmap',
    preguntas: ['¿Qué aprendiste?'],
    metaPorDefecto: VECES_POR_SEMANA(4, 'sesiones'),
  },
  BIENESTAR: {
    clave: 'BIENESTAR',
    nombre: 'Bienestar',
    release: RELEASES.R1B,
    queRegistra: 'Ánimo, energía, enfoque, qué funcionó y una lección',
    queCalcula: 'Promedios de 7 días y relación de la energía con lo que cumples',
    kpiPrincipal: 'Ánimo promedio de 7 días',
    preguntas: ['¿Qué funcionó hoy?'],
    metaPorDefecto: VECES_POR_SEMANA(7, 'días'),
  },
  DEJAR: {
    clave: 'DEJAR',
    nombre: 'Dejar un hábito',
    release: RELEASES.APLAZADO,
    queRegistra: 'Ocurrencia o impulso resistido y su disparador',
    queCalcula: 'Días sin ocurrencia y disparadores frecuentes',
    kpiPrincipal: '% de días sin ocurrencia en 28',
    preguntas: ['¿Qué lo disparó?'],
    metaPorDefecto: VECES_POR_SEMANA(7, 'días'),
  },
  FINANZAS: {
    clave: 'FINANZAS',
    nombre: 'Finanzas',
    release: RELEASES.APLAZADO,
    queRegistra: 'Monto, categoría, ingreso o gasto',
    queCalcula: 'Ahorro del mes y gasto por categoría',
    kpiPrincipal: 'Ahorro acumulado contra la meta del mes',
    preguntas: ['¿Qué gasto te sorprendió?'],
    metaPorDefecto: VECES_POR_SEMANA(7, 'días'),
  },
};

export const esClaveTipo = (valor: string): valor is ClaveTipo => (CLAVES_DE_TIPO as readonly string[]).includes(valor);

export const estaAbierto = (release: Release): boolean => RELEASES_ABIERTOS.includes(release);
