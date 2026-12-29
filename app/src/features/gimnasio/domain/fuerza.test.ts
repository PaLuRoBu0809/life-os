import { recordsDelMes } from './fuerza';

const punto = (fecha: string, valor: number) => ({ fecha, valor });

describe('récords del mes (HU-GYM-23, criterio 6)', () => {
  it('muestra el último de cada ejercicio, del más nuevo al más viejo', () => {
    const marcas = new Map([
      [
        'banca',
        [
          punto('2026-11-30', 60),
          punto('2026-12-02', 62),
          punto('2026-12-10', 64),
          punto('2026-12-20', 63),
        ],
      ],
      ['remo', [punto('2026-12-01', 50), punto('2026-12-15', 51)]],
    ]);
    expect(recordsDelMes(marcas, '2026-12-28')).toEqual([
      { ejercicioId: 'remo', ...punto('2026-12-15', 51) },
      { ejercicioId: 'banca', ...punto('2026-12-10', 64) },
    ]);
  });

  it('la primera vez, repetir la marca o un récord de otro mes no cuentan', () => {
    const marcas = new Map([
      ['nuevo', [punto('2026-12-01', 50)]],
      ['igual', [punto('2026-11-01', 50), punto('2026-12-01', 50)]],
      ['viejo', [punto('2026-10-01', 50), punto('2026-11-01', 55), punto('2026-12-01', 54)]],
    ]);
    expect(recordsDelMes(marcas, '2026-12-28')).toEqual([]);
  });
});
