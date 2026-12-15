import { describe, expect, it } from 'vitest';
import { esquemaDatosPersonalizado } from './esquema.ts';

const METRICA_A = '0b6c9a3e-6d1f-4b8e-9c2a-1f5e7d3a9b10';
const METRICA_B = '7f2e4c1a-3b5d-4e6f-8a9b-0c1d2e3f4a5b';

describe('esquemaDatosPersonalizado (P-10)', () => {
  it('acepta valores por métrica: número, sí/no, texto y lista', () => {
    const datos = { valores: { [METRICA_A]: 12.5, [METRICA_B]: true } };
    expect(esquemaDatosPersonalizado.parse(datos)).toEqual(datos);
    expect(esquemaDatosPersonalizado.safeParse({ valores: { [METRICA_A]: 'Bien', [METRICA_B]: ['a', 'b'] } }).success).toBe(true);
  });

  it('acepta un check-in sin valores (nivel Rápido)', () => {
    expect(esquemaDatosPersonalizado.safeParse({ valores: {} }).success).toBe(true);
  });

  it('rechaza claves que no son el id de una métrica', () => {
    expect(esquemaDatosPersonalizado.safeParse({ valores: { peso: 70 } }).success).toBe(false);
  });

  it('rechaza valores sin forma conocida, infinitos o sin "valores"', () => {
    expect(esquemaDatosPersonalizado.safeParse({ valores: { [METRICA_A]: { x: 1 } } }).success).toBe(false);
    expect(esquemaDatosPersonalizado.safeParse({ valores: { [METRICA_A]: Number.POSITIVE_INFINITY } }).success).toBe(false);
    expect(esquemaDatosPersonalizado.safeParse({}).success).toBe(false);
  });
});
