import vectores from '../../../../../contracts/vectores-volumen.json';
import type { Grupo } from './ejercicio';
import {
  contarPorGrupo,
  ejerciciosConMasVolumen,
  volumenPorRutina,
  type SerieDeCiclo,
} from './volumen';

const SERIE: SerieDeCiclo = {
  peso: 50,
  reps: 10,
  rir: 1,
  sesionId: 's1',
  rutinaId: 'torso',
  ejercicioId: 'banca',
  nombre: 'Press de banca',
  grupo: 'pecho',
  secundario: null,
};

describe('series efectivas por músculo (contracts/vectores-volumen.json)', () => {
  it.each(vectores.casos)('$nombre', ({ series, umbral, trabajados, esperado }) => {
    const contadas = contarPorGrupo(
      series.map((serie) => ({ ...SERIE, ...serie }) as SerieDeCiclo),
      umbral,
      trabajados as Grupo[],
    );
    expect(Object.fromEntries(contadas.map(({ grupo, ...resto }) => [grupo, resto]))).toEqual(
      esperado,
    );
  });
});

describe('volumen de un ciclo', () => {
  it('por rutina, con cuántas veces se hizo', () =>
    expect(
      volumenPorRutina([
        SERIE,
        SERIE,
        { ...SERIE, sesionId: 's2', rutinaId: 'pierna', peso: 100 },
        { ...SERIE, sesionId: 's3', rutinaId: 'pierna', peso: 100 },
      ]),
    ).toEqual([
      { rutinaId: 'torso', veces: 1, volumen: 1000 },
      { rutinaId: 'pierna', veces: 2, volumen: 2000 },
    ]));

  it('los 5 ejercicios con más volumen, sin los de peso corporal', () => {
    const series = [40, 90, 60, 0, 80, 70, 50].map((peso, i) => ({
      ...SERIE,
      peso,
      ejercicioId: String(i),
      nombre: `E${peso}`,
    }));
    expect(ejerciciosConMasVolumen(series).map(({ nombre }) => nombre)).toEqual([
      'E90',
      'E80',
      'E70',
      'E60',
      'E50',
    ]);
  });
});
