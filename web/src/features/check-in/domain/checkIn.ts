// Check-in en tres niveles (HU-08, ADR 0013, spec 004). Datos del tipo, estado y reflexión.
import { z } from 'zod';
import { ESTADOS_DE_CHECK_IN, NIVELES_DE_CHECK_IN, type EstadoCheckIn, type NivelCheckIn } from '@/features/tipos';

export const MOTIVOS_NO_HECHO = ['CANSANCIO', 'TIEMPO', 'OLVIDO', 'CLIMA', 'SIN_GANAS', 'OTRO'] as const;
export type MotivoNoHecho = (typeof MOTIVOS_NO_HECHO)[number];

export const NOMBRE_DE_MOTIVO: Readonly<Record<MotivoNoHecho, string>> = {
  CANSANCIO: 'Cansancio',
  TIEMPO: 'Tiempo',
  OLVIDO: 'Olvido',
  CLIMA: 'Clima',
  SIN_GANAS: 'Sin ganas',
  OTRO: 'Otro',
};

export const CONTEXTOS = ['DORMI_MAL', 'POCO_TIEMPO', 'ESTRES', 'MOLESTIA', 'ACOMPANADO', 'CON_ENERGIA'] as const;
export type Contexto = (typeof CONTEXTOS)[number];

export const NOMBRE_DE_CONTEXTO: Readonly<Record<Contexto, string>> = {
  DORMI_MAL: 'Dormí mal',
  POCO_TIEMPO: 'Poco tiempo',
  ESTRES: 'Estrés',
  MOLESTIA: 'Molestia',
  ACOMPANADO: 'Acompañado',
  CON_ENERGIA: 'Con energía',
};

export const NOMBRE_DE_ESTADO: Readonly<Record<EstadoCheckIn, string>> = {
  HECHO: 'Hecho',
  PARCIAL: 'Parcial',
  NO_HECHO: 'No lo hice',
};

export const LARGO_MAXIMO_TEXTO = 1000;
const textoLibre = z.string().trim().max(LARGO_MAXIMO_TEXTO, `Máximo ${LARGO_MAXIMO_TEXTO} caracteres`);

/** Preguntas condicionales (ADR 0013): vienen de reglas, la IA no las inventa. */
export const PREGUNTAS_CONDICIONALES = {
  SUENO: '¿Cómo dormiste?',
  MOLESTIA: '¿Dónde te molesta y desde cuándo?',
} as const;
export type ClavePreguntaCondicional = keyof typeof PREGUNTAS_CONDICIONALES;

export const ENERGIA_BAJA = 2;

export interface Reflexion {
  readonly nota: string;
  readonly comoFue: string;
  readonly porQue: string;
  readonly ajuste: string;
  readonly condicionales: Readonly<Partial<Record<ClavePreguntaCondicional, string>>>;
}

/** Lo que la persona edita en la pantalla; puede tener campos de un nivel mayor al elegido. */
export interface BorradorCheckIn {
  readonly nivel: NivelCheckIn;
  readonly estado: EstadoCheckIn | null;
  readonly motivoNoHecho: MotivoNoHecho | null;
  readonly energia: number | null;
  readonly esfuerzo: number | null;
  readonly contexto: readonly Contexto[];
  readonly reflexion: Reflexion;
}

export const REFLEXION_VACIA: Reflexion = { nota: '', comoFue: '', porQue: '', ajuste: '', condicionales: {} };

export const borradorVacio = (nivel: NivelCheckIn): BorradorCheckIn => ({
  nivel,
  estado: null,
  motivoNoHecho: null,
  energia: null,
  esfuerzo: null,
  contexto: [],
  reflexion: REFLEXION_VACIA,
});

const ORDEN_DE_NIVEL: Readonly<Record<NivelCheckIn, number>> = { RAPIDO: 0, ESTANDAR: 1, PROFUNDO: 2 };
export const incluyeNivel = (nivel: NivelCheckIn, minimo: NivelCheckIn): boolean => ORDEN_DE_NIVEL[nivel] >= ORDEN_DE_NIVEL[minimo];

/** Preguntas condicionales que aplican al borrador (solo desde Estándar, que es donde se ven energía y contexto). */
export function preguntasCondicionales(borrador: BorradorCheckIn): readonly ClavePreguntaCondicional[] {
  if (!incluyeNivel(borrador.nivel, NIVELES_DE_CHECK_IN.ESTANDAR)) return [];
  const claves: ClavePreguntaCondicional[] = [];
  if (borrador.energia !== null && borrador.energia <= ENERGIA_BAJA) claves.push('SUENO');
  if (borrador.contexto.includes('MOLESTIA')) claves.push('MOLESTIA');
  return claves;
}

export const esquemaRegistro = z
  .object({
    nivel: z.enum(NIVELES_DE_CHECK_IN),
    estado: z.enum(ESTADOS_DE_CHECK_IN, { error: 'Elige cómo te fue' }),
    motivoNoHecho: z.enum(MOTIVOS_NO_HECHO).nullable(),
    energia: z.number().int().min(1).max(5).nullable(),
    esfuerzo: z.number().int().min(1).max(10).nullable(),
    contexto: z.array(z.enum(CONTEXTOS)),
    reflexion: z.object({
      nota: textoLibre,
      comoFue: textoLibre,
      porQue: textoLibre,
      ajuste: textoLibre,
      condicionales: z.partialRecord(z.enum(['SUENO', 'MOLESTIA']), textoLibre),
    }),
  })
  .refine((registro) => registro.estado !== ESTADOS_DE_CHECK_IN.NO_HECHO || registro.motivoNoHecho !== null, {
    message: 'Elige un motivo',
    path: ['motivoNoHecho'],
  });

export type RegistroCheckIn = z.infer<typeof esquemaRegistro>;

/**
 * Deja solo lo que corresponde al nivel elegido (si la persona llenó Profundo y volvió a Rápido,
 * no se guarda lo que ya no ve) y el motivo solo si no lo hizo.
 */
export function recortarPorNivel(borrador: BorradorCheckIn): BorradorCheckIn {
  const estandar = incluyeNivel(borrador.nivel, NIVELES_DE_CHECK_IN.ESTANDAR);
  const profundo = incluyeNivel(borrador.nivel, NIVELES_DE_CHECK_IN.PROFUNDO);
  const aplican = new Set(preguntasCondicionales(borrador));
  const condicionales = Object.fromEntries(
    Object.entries(borrador.reflexion.condicionales).filter(
      ([clave, respuesta]) => aplican.has(clave as ClavePreguntaCondicional) && respuesta.trim() !== '',
    ),
  );
  return {
    ...borrador,
    motivoNoHecho: borrador.estado === ESTADOS_DE_CHECK_IN.NO_HECHO ? borrador.motivoNoHecho : null,
    energia: estandar ? borrador.energia : null,
    contexto: estandar ? borrador.contexto : [],
    esfuerzo: profundo ? borrador.esfuerzo : null,
    reflexion: {
      nota: borrador.reflexion.nota,
      comoFue: estandar ? borrador.reflexion.comoFue : '',
      porQue: profundo ? borrador.reflexion.porQue : '',
      ajuste: profundo ? borrador.reflexion.ajuste : '',
      condicionales,
    },
  };
}

/** Fecha local AAAA-MM-DD (check_in.fecha es la fecha del usuario, no la UTC). */
export function fechaLocal(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

/** El check-in de un toque desde Hoy (RNF-01). */
export const registroDeUnToque = (): RegistroCheckIn => ({
  nivel: NIVELES_DE_CHECK_IN.RAPIDO,
  estado: ESTADOS_DE_CHECK_IN.HECHO,
  motivoNoHecho: null,
  energia: null,
  esfuerzo: null,
  contexto: [],
  reflexion: REFLEXION_VACIA,
});
