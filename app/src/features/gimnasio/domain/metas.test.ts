import vectores from '../../../../../contracts/vectores-metas.json';
import { medirFuerza, sumarFuerza } from './fuerza';
import {
  ciclosQueCaben,
  editarNivel,
  fechaDeLlegada,
  medirMeta,
  nivelesDelCamino,
  ritmoNecesario,
  type TipoMeta,
} from './metas';

describe('camino y estado de una meta (contracts/vectores-metas.json)', () => {
  it.each(vectores.metas)('$nombre', ({ tipo, inicio, fijos, fin, hoy, actual, esperado }) => {
    const camino = { inicio, fijos, fin };
    expect(nivelesDelCamino(tipo as TipoMeta, camino, hoy)).toEqual(esperado.niveles);
    expect(medirMeta(tipo as TipoMeta, camino, actual, hoy)).toMatchObject({
      esperado: esperado.esperado,
      comoVa: esperado.comoVa,
    });
  });
});

describe('1RM actual y ritmo (contracts/vectores-metas.json)', () => {
  it.each(vectores.ritmos)('$nombre', ({ sesiones, hoy, esperado }) => {
    expect(medirFuerza(sesiones, hoy)).toMatchObject(esperado);
  });

  it('sin ninguna sesión no hay marca', () => expect(medirFuerza([], '2026-12-28')).toBeNull());
});

describe('total de fuerza (HU-GYM-19, criterio 6)', () => {
  const banca = [
    { fecha: '2026-12-01', valor: 55 },
    { fecha: '2026-12-10', valor: 57 },
  ];
  const remo = [
    { fecha: '2026-12-05', valor: 60 },
    { fecha: '2026-12-12', valor: 62 },
  ];

  it('suma las marcas y empieza cuando todos tienen una', () =>
    expect(sumarFuerza([banca, remo], '2026-12-28')).toEqual({
      actual: 119,
      cambio: 4,
      curva: [
        { fecha: '2026-12-05', valor: 115 },
        { fecha: '2026-12-10', valor: 117 },
        { fecha: '2026-12-12', valor: 119 },
      ],
    }));

  it('un ejercicio sin marca no cuenta', () => {
    expect(sumarFuerza([banca, []], '2026-12-28')?.actual).toBe(57);
    expect(sumarFuerza([[], []], '2026-12-28')).toBeNull();
  });
});

describe('ritmo y plazos', () => {
  it('lo necesario por mes sale de lo que falta y del tiempo que queda', () => {
    expect(ritmoNecesario(58.5, 60, '2026-12-28', '2027-06-30')).toBe(0.2);
    expect(ritmoNecesario(80, 75, '2027-01-01', '2027-04-02')).toBe(-1.7);
  });

  it('dice cuándo llega a un ritmo, o que a ese no llega', () => {
    expect(fechaDeLlegada(58, 60, 2, '2027-01-01')).toBe('2027-02-01');
    expect(fechaDeLlegada(80, 78, -1, '2027-01-01')).toBe('2027-03-03');
    expect(fechaDeLlegada(58, 60, 0, '2027-01-01')).toBeNull();
    expect(fechaDeLlegada(58, 60, -1, '2027-01-01')).toBeNull();
    expect(fechaDeLlegada(58, 600, 0.1, '2027-01-01')).toBeNull();
  });

  it('cuenta los ciclos que caben (HU-GYM-20, criterio 1)', () => {
    expect(ciclosQueCaben('2027-01-01', '2027-02-15', 9)).toBe(5);
    expect(ciclosQueCaben('2027-01-01', '2027-01-09', 9)).toBe(0);
    expect(ciclosQueCaben('2027-01-01', '2027-02-15', 0)).toBe(0);
  });

  it('editar un nivel borra los que se habían escrito después (HU-GYM-22, criterio 3)', () => {
    const [marzo, junio] = [
      { fecha: '2027-03-28', valor: 59 },
      { fecha: '2027-06-28', valor: 62 },
    ];
    const enero = { fecha: '2027-01-28', valor: 58.6 };
    expect(editarNivel([marzo], junio)).toEqual([marzo, junio]);
    expect(editarNivel([marzo, junio], enero)).toEqual([enero]);
    expect(editarNivel([marzo], { ...marzo, valor: 60 })).toEqual([{ ...marzo, valor: 60 }]);
  });
});
