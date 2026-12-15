import { describe, expect, it } from 'vitest';
import { esquemaNuevaArea, leerColor, leerIcono } from './area.ts';

describe('esquemaNuevaArea (spec 003, criterio 2)', () => {
  it('acepta un área y le quita espacios al nombre', () => {
    expect(esquemaNuevaArea.parse({ nombre: '  Salud ', icono: 'SALUD', color: 'VERDE' }).nombre).toBe('Salud');
  });

  it('rechaza un nombre vacío o de más de 40 caracteres', () => {
    expect(esquemaNuevaArea.safeParse({ nombre: '  ', icono: 'SALUD', color: 'VERDE' }).success).toBe(false);
    expect(esquemaNuevaArea.safeParse({ nombre: 'a'.repeat(41), icono: 'SALUD', color: 'VERDE' }).success).toBe(false);
  });

  it('rechaza íconos o colores que no están en la lista', () => {
    expect(esquemaNuevaArea.safeParse({ nombre: 'Salud', icono: 'COHETE', color: 'VERDE' }).success).toBe(false);
    expect(esquemaNuevaArea.safeParse({ nombre: 'Salud', icono: 'SALUD', color: 'NEGRO' }).success).toBe(false);
  });
});

describe('leerIcono y leerColor', () => {
  it('devuelven el valor si es conocido y el de por defecto si no', () => {
    expect(leerIcono('LECTURA')).toBe('LECTURA');
    expect(leerIcono(null)).toBe('SALUD');
    expect(leerColor('AZUL')).toBe('AZUL');
    expect(leerColor('fucsia')).toBe('VERDE');
  });
});
