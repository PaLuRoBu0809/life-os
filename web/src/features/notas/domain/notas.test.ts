import { describe, expect, it } from 'vitest';
import vectores from '../../../../../contracts/vectores-notas.json';
import { esquemaNota, estadoDeEnlace, leerEtiquetas, tituloDeNota } from './nota.ts';
import { fragmentoConCoincidencia, raicesDeConsulta, resaltar } from './resaltado.ts';

describe('tituloDeNota (vectores-notas.json)', () => {
  it.each(vectores.titulo)('$nombre', ({ nota, esperado }) => {
    expect(tituloDeNota(nota)).toBe(esperado);
  });
});

describe('resaltar (vectores-notas.json)', () => {
  it.each(vectores.resaltado)('$nombre', ({ texto, consulta, esperado }) => {
    expect(resaltar(texto, consulta)).toEqual(esperado);
  });

  it('ignora operadores y palabras de una letra', () => {
    expect(raicesDeConsulta('"dos usuarios" -x or y')).toEqual(['dos', 'usuari']);
  });

  it('el fragmento se centra en la primera coincidencia', () => {
    const texto = `${'a '.repeat(80)}RLS al final`;
    expect(fragmentoConCoincidencia(texto, 'rls', 10).startsWith('…')).toBe(true);
    expect(fragmentoConCoincidencia(texto, 'rls', 10)).toContain('RLS');
  });
});

describe('nota (HU-73)', () => {
  const vacia = { titulo: '', idea: '', cuerpo: '', resumen: '', explicaloSimple: '', etiquetas: [] };

  it('exige al menos idea, título o cuerpo', () => {
    expect(esquemaNota.safeParse(vacia).success).toBe(false);
    expect(esquemaNota.safeParse({ ...vacia, idea: 'Algo' }).success).toBe(true);
  });

  it('etiquetas en minúsculas y sin repetir', () => {
    expect(leerEtiquetas('Lectura, Hábitos , lectura,,')).toEqual(['lectura', 'hábitos']);
  });

  it('suelta, enlazada o "Sin enlace" cuando se borró el elemento', () => {
    expect(estadoDeEnlace({ entidad: null, entidadId: null })).toBe('SUELTA');
    expect(estadoDeEnlace({ entidad: 'LIBRO', entidadId: 'x' })).toBe('ENLAZADA');
    expect(estadoDeEnlace({ entidad: 'LIBRO', entidadId: null })).toBe('SIN_ENLACE');
  });
});
