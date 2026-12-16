// @vitest-environment node
// Spec 014 contra Supabase local: preguntas desde una nota con su repaso, respuesta todo o nada y retención.
import { beforeAll, describe, expect, it } from 'vitest';
import { crearHabilidad } from '@/features/tipos/habilidad/infrastructure/habilidades.ts';
import { supabase } from '@/shared/supabase/cliente.ts';
import { calificar } from '../domain/fsrs.ts';
import { CALIFICACIONES, repasosDeHoy, retencionesPorHabilidad } from '../domain/repaso.ts';
import { crearPreguntas, leerPreguntas, leerRespuestas, responderRepaso } from './repaso.ts';

describe('Repaso en Supabase (spec 014)', () => {
  let habilidadId: string;
  let notaId: string;

  beforeAll(async () => {
    const { error } = await supabase.auth.signUp({ email: `prueba-${crypto.randomUUID()}@lifeos.prueba`, password: 'clave-de-prueba-123' });
    if (error) throw error;
    habilidadId = (await crearHabilidad({ nombre: 'NumPy', nivelPercibido: 2, enRoadmap: true })).id;
    notaId = (await supabase.from('nota').insert({ idea: 'Broadcasting extiende dimensiones', entidad: 'HABILIDAD', entidad_id: habilidadId }).select('id').single().throwOnError()).data.id;
  });

  it('HU-75: las preguntas quedan enlazadas a la nota y a la habilidad y vencen ya', async () => {
    await crearPreguntas(
      [
        { enunciado: '¿Qué es broadcasting?', respuesta: 'Extender dimensiones compatibles' },
        { enunciado: '¿Qué es un ndarray?', respuesta: 'Un arreglo de n dimensiones' },
      ],
      { notaId, habilidadId },
    );
    const preguntas = await leerPreguntas();
    expect(preguntas).toHaveLength(2);
    expect(preguntas[0]).toMatchObject({ notaId, habilidadId, estadoFsrs: null });
    expect(repasosDeHoy(preguntas, '2099-01-01')).toHaveLength(2);
  });

  it('HU-56: responder guarda el estado FSRS, la próxima fecha y el historial', async () => {
    const [primera] = await leerPreguntas();
    if (!primera) throw new Error('Sin preguntas');
    const ahora = new Date();
    const resultado = calificar(primera.estadoFsrs, CALIFICACIONES.BIEN, ahora);
    await responderRepaso(primera.id, CALIFICACIONES.BIEN, resultado, '2026-12-16');
    const leida = (await leerPreguntas()).find((pregunta) => pregunta.id === primera.id);
    expect(new Date(leida?.venceEn ?? 0).getTime()).toBe(new Date(resultado.venceEn).getTime());
    expect(leida?.estadoFsrs).toMatchObject({ reps: 1 });
    expect(await leerRespuestas('2026-12-01')).toEqual([{ fecha: '2026-12-16', calificacion: 3, habilidadId }]);
  });

  it('HU-67: la retención de la habilidad sale de sus respuestas', async () => {
    const [, segunda] = await leerPreguntas();
    if (!segunda) throw new Error('Sin preguntas');
    await responderRepaso(segunda.id, CALIFICACIONES.OTRA_VEZ, calificar(null, CALIFICACIONES.OTRA_VEZ, new Date()), '2026-12-16');
    const retencion = retencionesPorHabilidad(await leerRespuestas('2026-11-19'), '2026-12-16').get(habilidadId);
    expect(retencion).toEqual({ repasos: 2, porcentaje: 50, color: 'AMBAR' });
  });

  it('una calificación fuera de 1–4 no deja nada a medias', async () => {
    const [primera] = await leerPreguntas();
    if (!primera) throw new Error('Sin preguntas');
    const antes = await leerRespuestas('2026-12-01');
    const { error } = await supabase.rpc('responder_repaso', { p_pregunta_id: primera.id, p_calificacion: 9, p_estado_fsrs: {}, p_vence_en: new Date().toISOString(), p_fecha: '2026-12-16' });
    expect(error?.code).toBe('23514');
    expect(await leerRespuestas('2026-12-01')).toEqual(antes);
  });

  it('borrar la nota deja las preguntas sin nota', async () => {
    await supabase.from('nota').delete().eq('id', notaId).throwOnError();
    expect((await leerPreguntas()).every((pregunta) => pregunta.notaId === null)).toBe(true);
  });
});
