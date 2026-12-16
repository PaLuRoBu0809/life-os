import { describe, expect, it } from 'vitest';
import vectores from '../../../../../contracts/vectores-repaso.json';
import { calificar } from './fsrs.ts';
import { CALIFICACIONES, esAcierto, esquemaNuevasPreguntas, estaAtrasado, repasosDeHoy, retencionesPorHabilidad, type Calificacion, type PreguntaConRepaso } from './repaso.ts';

describe('Repaso (vectores-repaso.json)', () => {
  it.each(vectores.acierto)('calificación $calificacion → acierto $acierto', ({ calificacion, acierto }) => {
    expect(esAcierto(calificacion as Calificacion)).toBe(acierto);
  });

  it.each(vectores.atrasado)('$nombre', ({ vence, hoy, atrasado }) => {
    expect(estaAtrasado(vence, hoy)).toBe(atrasado);
  });

  it.each(vectores.preguntas)('preguntas: $nombre', ({ preguntas, error }) => {
    const resultado = esquemaNuevasPreguntas.safeParse(preguntas.map(([enunciado, respuesta]) => ({ enunciado, respuesta })));
    expect(resultado.success ? null : resultado.error.issues[0]?.message).toBe(error);
  });

  it('retención por habilidad con las respuestas de sus preguntas (HU-67)', () => {
    const { hoy, respuestas, esperado } = vectores.retencionPorHabilidad;
    const retenciones = retencionesPorHabilidad(
      respuestas.map((respuesta) => ({ ...respuesta, calificacion: respuesta.calificacion as Calificacion })),
      hoy,
    );
    expect(Object.fromEntries(retenciones)).toEqual(esperado);
  });
});

describe('Repasos de hoy (HU-56, 27)', () => {
  const pregunta = (id: string, venceEn: string): PreguntaConRepaso => ({ id, enunciado: id, respuesta: '', notaId: null, habilidadId: null, venceEn, estadoFsrs: null });

  it('incluye las vencidas hasta hoy, primero las atrasadas, y deja fuera las de mañana', () => {
    const lista = repasosDeHoy(
      [pregunta('hoy', '2026-12-16T09:00:00'), pregunta('manana', '2026-12-17T09:00:00'), pregunta('vieja', '2026-12-10T09:00:00'), pregunta('ayer', '2026-12-15T09:00:00')],
      '2026-12-16',
    );
    expect(lista.map(({ pregunta: { id }, atrasado }) => [id, atrasado])).toEqual([
      ['vieja', true],
      ['ayer', false],
      ['hoy', false],
    ]);
  });
});

describe('FSRS (HU-56)', () => {
  const ahora = new Date('2026-12-16T12:00:00Z');

  it('una pregunta nueva calificada "Bien" vence después que con "Otra vez"', () => {
    const otraVez = calificar(null, CALIFICACIONES.OTRA_VEZ, ahora);
    const bien = calificar(null, CALIFICACIONES.BIEN, ahora);
    expect(new Date(otraVez.venceEn).getTime()).toBeGreaterThan(ahora.getTime());
    expect(new Date(bien.venceEn).getTime()).toBeGreaterThan(new Date(otraVez.venceEn).getTime());
    expect(bien.estado.reps).toBe(1);
  });

  it('cada pregunta lleva su propio estado: tras varios "Bien" el intervalo crece', () => {
    let estado: unknown = null;
    let momento = ahora;
    const intervalos: number[] = [];
    for (let vez = 0; vez < 4; vez += 1) {
      const resultado = calificar(estado, CALIFICACIONES.BIEN, momento);
      const siguiente = new Date(resultado.venceEn);
      intervalos.push(siguiente.getTime() - momento.getTime());
      estado = resultado.estado;
      momento = siguiente;
    }
    expect(intervalos.at(-1)).toBeGreaterThan(intervalos[1] ?? 0);
    expect(intervalos.at(-1) ?? 0).toBeGreaterThanOrEqual(24 * 60 * 60 * 1000);
  });

  it('un estado guardado ilegible se trata como pregunta nueva', () => {
    expect(calificar({ basura: true }, CALIFICACIONES.BIEN, ahora)).toEqual(calificar(null, CALIFICACIONES.BIEN, ahora));
  });
});
