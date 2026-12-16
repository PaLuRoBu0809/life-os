import { describe, expect, it } from 'vitest';
import { borrarDatosLocales, claveLocal } from './almacenLocal.ts';

describe('almacén local', () => {
  it('borra solo las claves de Life OS', () => {
    localStorage.setItem(claveLocal('sesion-fuerza'), '{}');
    localStorage.setItem('otra-app', 'x');
    borrarDatosLocales();
    expect(localStorage.getItem(claveLocal('sesion-fuerza'))).toBeNull();
    expect(localStorage.getItem('otra-app')).toBe('x');
  });
});
