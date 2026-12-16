import { supabase } from '@/shared/supabase/cliente.ts';
import type { Json } from '@/shared/supabase/tipos.ts';
import type { ResultadoDeRepaso } from '../domain/fsrs.ts';
import { CALIFICACIONES, type Calificacion, type NuevaPregunta, type PreguntaConRepaso, type RespuestaRegistrada } from '../domain/repaso.ts';

const ESTADO_APROBADA = 'APROBADA';
const CALIFICACIONES_VALIDAS: readonly number[] = Object.values(CALIFICACIONES);
const esCalificacion = (valor: number): valor is Calificacion => CALIFICACIONES_VALIDAS.includes(valor);

/** Las preguntas aprobadas con su estado FSRS. */
export async function leerPreguntas(): Promise<readonly PreguntaConRepaso[]> {
  const { data, error } = await supabase
    .from('pregunta')
    .select('id, enunciado, respuesta, nota_id, habilidad_id, repaso(estado_fsrs, vence_en)')
    .eq('estado', ESTADO_APROBADA)
    .order('creado_en');
  if (error) throw error;
  return data.flatMap((fila) => {
    const repaso = Array.isArray(fila.repaso) ? fila.repaso[0] : fila.repaso;
    if (!repaso) return [];
    return [{ id: fila.id, enunciado: fila.enunciado, respuesta: fila.respuesta, notaId: fila.nota_id, habilidadId: fila.habilidad_id, venceEn: repaso.vence_en, estadoFsrs: repaso.estado_fsrs }];
  });
}

export interface EnlaceDePreguntas {
  readonly notaId: string | null;
  readonly habilidadId: string | null;
}

/** Guarda de 1 a 3 preguntas propias; cada una nace con su repaso (trigger `pregunta_crear_repaso`). */
export async function crearPreguntas(preguntas: readonly NuevaPregunta[], enlace: EnlaceDePreguntas): Promise<void> {
  const { error } = await supabase
    .from('pregunta')
    .insert(preguntas.map((pregunta) => ({ enunciado: pregunta.enunciado, respuesta: pregunta.respuesta, nota_id: enlace.notaId, habilidad_id: enlace.habilidadId })));
  if (error) throw error;
}

/** Guarda el estado FSRS nuevo y la respuesta en el historial, todo o nada (RPC `responder_repaso`). */
export async function responderRepaso(preguntaId: string, calificacion: Calificacion, resultado: ResultadoDeRepaso, fecha: string): Promise<void> {
  const { error } = await supabase.rpc('responder_repaso', {
    p_pregunta_id: preguntaId,
    p_calificacion: calificacion,
    p_estado_fsrs: resultado.estado as unknown as Json,
    p_vence_en: resultado.venceEn,
    p_fecha: fecha,
  });
  if (error) throw error;
}

/** Respuestas desde una fecha, con la habilidad de su pregunta (retención, HU-67). */
export async function leerRespuestas(desde: string): Promise<readonly RespuestaRegistrada[]> {
  const { data, error } = await supabase.from('registro_repaso').select('fecha, calificacion, pregunta(habilidad_id)').gte('fecha', desde);
  if (error) throw error;
  return data.flatMap((fila) => (esCalificacion(fila.calificacion) ? [{ fecha: fila.fecha, calificacion: fila.calificacion, habilidadId: fila.pregunta?.habilidad_id ?? null }] : []));
}

export async function borrarPregunta(id: string): Promise<void> {
  const { error } = await supabase.from('pregunta').delete().eq('id', id);
  if (error) throw error;
}
