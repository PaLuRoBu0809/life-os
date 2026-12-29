import {
  cambioDePeso,
  composicionEn,
  curvaDePeso,
  pesoEn,
  queTocaMedir,
  tendenciaDelCuerpo,
  type MedidaDelDia,
} from './cuerpo';

const medida = (
  fecha: string,
  peso: number | null,
  cintura: number | null = null,
  cuello: number | null = null,
): MedidaDelDia => ({ fecha, peso, cintura, cuello });

describe('peso promedio de la semana (HU-GYM-24, criterio 1)', () => {
  const medidas = [
    medida('2026-12-14', 73),
    medida('2026-12-21', 74),
    medida('2026-12-24', 74.4),
    medida('2026-12-27', 74.3),
  ];

  it('promedia los 7 días hasta el último registro', () => {
    expect(pesoEn(medidas, '2026-12-28')).toBe(74.2);
    expect(pesoEn(medidas, '2026-12-20')).toBe(73);
    expect(pesoEn(medidas, '2026-12-01')).toBeNull();
  });

  it('un punto por semana en la curva', () =>
    expect(curvaDePeso(medidas, '2026-12-28')).toEqual([
      { fecha: '2026-12-14', valor: 73 },
      { fecha: '2026-12-21', valor: 74 },
      { fecha: '2026-12-28', valor: 74.4 },
    ]));
});

describe('composición y tendencia (HU-GYM-24, criterios 2 y 3)', () => {
  const inicio = medida('2026-10-10', 73.3, 82, 38);

  it('separa masa magra y grasa', () => {
    const composicion = composicionEn([inicio], 175, '2026-10-10');
    expect(composicion).toMatchObject({ peso: 73.3 });
    expect((composicion?.masaMagra ?? 0) + (composicion?.masaGrasa ?? 0)).toBeCloseTo(73.3, 5);
    expect(composicionEn([inicio], null, '2026-10-10')).toBeNull();
    expect(composicionEn([medida('2026-10-10', 73.3)], 175, '2026-10-10')).toBeNull();
  });

  it('solo hay tendencia con 2 meses de medidas', () => {
    const pronto = [inicio, medida('2026-12-01', 74.2, 81, 38)];
    expect(tendenciaDelCuerpo(pronto, 175, '2026-12-01')).toBeNull();
    expect(cambioDePeso(pronto, '2026-12-01')).toBeNull();
    const despues = [inicio, medida('2026-12-20', 74.2, 81, 38)];
    const tendencia = tendenciaDelCuerpo(despues, 175, '2026-12-28');
    expect(tendencia?.magra).toBeGreaterThan(0);
    expect(tendencia?.grasa).toBeLessThan(0);
    expect(cambioDePeso(despues, '2026-12-28')).toBe(0.9);
  });
});

describe('qué toca medir (HU-GYM-24, criterio 6)', () => {
  it('peso 3 mañanas por semana, no dos días seguidos', () => {
    const toca = (...fechas: readonly string[]) =>
      queTocaMedir(
        fechas.map((fecha) => medida(fecha, 74)),
        '2026-12-28',
      ).peso;
    expect(toca()).toBe(true);
    expect(toca('2026-12-28')).toBe(false);
    expect(toca('2026-12-27')).toBe(false);
    expect(toca('2026-12-26')).toBe(true);
    expect(toca('2026-12-22', '2026-12-24', '2026-12-26')).toBe(false);
  });

  it('cintura y cuello cada 2 semanas', () => {
    const toca = (fecha: string) =>
      queTocaMedir([medida(fecha, null, 81, 38)], '2026-12-28').contorno;
    expect(toca('2026-12-15')).toBe(false);
    expect(toca('2026-12-14')).toBe(true);
  });
});
