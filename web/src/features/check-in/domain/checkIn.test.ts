import { describe, expect, it } from 'vitest';
import {
  borradorVacio,
  esquemaRegistro,
  fechaLocal,
  preguntasCondicionales,
  recortarPorNivel,
  registroDeUnToque,
  type BorradorCheckIn,
} from './checkIn.ts';

const lleno: BorradorCheckIn = {
  nivel: 'PROFUNDO',
  estado: 'HECHO',
  motivoNoHecho: 'TIEMPO',
  energia: 2,
  esfuerzo: 8,
  contexto: ['MOLESTIA'],
  reflexion: {
    nota: 'Pierna',
    comoFue: 'Bien',
    porQue: 'Dormí poco',
    ajuste: 'Bajar peso',
    condicionales: { SUENO: '5 horas', MOLESTIA: 'Rodilla, desde ayer' },
  },
};

describe('recortarPorNivel (ADR 0013)', () => {
  it('en Profundo guarda todo, menos el motivo si sí lo hizo', () => {
    expect(recortarPorNivel(lleno)).toEqual({ ...lleno, motivoNoHecho: null });
  });

  it('en Estándar quita esfuerzo, por qué y ajuste', () => {
    const recortado = recortarPorNivel({ ...lleno, nivel: 'ESTANDAR' });
    expect(recortado).toMatchObject({ energia: 2, contexto: ['MOLESTIA'], esfuerzo: null });
    expect(recortado.reflexion).toMatchObject({ comoFue: 'Bien', porQue: '', ajuste: '' });
    expect(recortado.reflexion.condicionales).toEqual({ SUENO: '5 horas', MOLESTIA: 'Rodilla, desde ayer' });
  });

  it('en Rápido deja solo estado y nota', () => {
    const recortado = recortarPorNivel({ ...lleno, nivel: 'RAPIDO' });
    expect(recortado).toMatchObject({ energia: null, esfuerzo: null, contexto: [] });
    expect(recortado.reflexion).toEqual({ nota: 'Pierna', comoFue: '', porQue: '', ajuste: '', condicionales: {} });
  });

  it('conserva el motivo solo en "No lo hice" y quita respuestas condicionales que ya no aplican', () => {
    const recortado = recortarPorNivel({ ...lleno, estado: 'NO_HECHO', energia: 4, contexto: [] });
    expect(recortado.motivoNoHecho).toBe('TIEMPO');
    expect(recortado.reflexion.condicionales).toEqual({});
  });
});

describe('preguntasCondicionales', () => {
  it('energía ≤ 2 pregunta por el sueño y "Molestia" por dónde', () => {
    expect(preguntasCondicionales({ ...borradorVacio('ESTANDAR'), energia: 2, contexto: ['MOLESTIA'] })).toEqual([
      'SUENO',
      'MOLESTIA',
    ]);
    expect(preguntasCondicionales({ ...borradorVacio('ESTANDAR'), energia: 3 })).toEqual([]);
  });

  it('en Rápido no hay condicionales', () => {
    expect(preguntasCondicionales({ ...borradorVacio('RAPIDO'), energia: 1 })).toEqual([]);
  });
});

describe('esquemaRegistro', () => {
  it('exige estado', () => {
    const resultado = esquemaRegistro.safeParse(borradorVacio('RAPIDO'));
    expect(resultado.error?.issues[0]?.message).toBe('Elige cómo te fue');
  });

  it('"No lo hice" exige motivo (HU-46)', () => {
    const resultado = esquemaRegistro.safeParse({ ...borradorVacio('RAPIDO'), estado: 'NO_HECHO' });
    expect(resultado.error?.issues[0]).toMatchObject({ message: 'Elige un motivo', path: ['motivoNoHecho'] });
    expect(esquemaRegistro.safeParse({ ...borradorVacio('RAPIDO'), estado: 'NO_HECHO', motivoNoHecho: 'CLIMA' }).success).toBe(true);
  });

  it('rechaza energía o esfuerzo fuera de rango', () => {
    expect(esquemaRegistro.safeParse({ ...lleno, energia: 6 }).success).toBe(false);
    expect(esquemaRegistro.safeParse({ ...lleno, esfuerzo: 0 }).success).toBe(false);
  });

  it('el registro de un toque es válido', () => {
    expect(esquemaRegistro.safeParse(registroDeUnToque()).success).toBe(true);
  });
});

describe('fechaLocal', () => {
  it('usa la fecha local, con ceros', () => {
    expect(fechaLocal(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
