import { describe, expect, it } from 'vitest';
import vectores from '../../../../../contracts/vectores-metas.json';
import { avanceDeMeta, metasPorCerrar } from './avance.ts';
import { esquemaNuevaMeta, MENSAJE_PADRE_MENOR, MENSAJE_SIN_MEDICION, periodoDe, validarPadre, type Horizonte, type Meta } from './meta.ts';
import { esquemaRevision, resumenSemanalPorArea, semanaARevisar, semanaDeLasPrioridades } from './revision.ts';

interface MetaDelVector {
  readonly id: string;
  readonly horizonte: string;
  readonly inicio: string;
  readonly fin: string;
  readonly medicion: unknown;
  readonly padreId?: string;
  readonly cerradoEn?: string;
  readonly avanceFinal?: number;
  readonly archivadoEn?: string;
}

const aMeta = (meta: MetaDelVector): Meta => ({
  id: meta.id,
  areaId: 'area',
  resultado: meta.id,
  horizonte: meta.horizonte as Horizonte,
  inicio: meta.inicio,
  fin: meta.fin,
  padreId: meta.padreId ?? null,
  medicion: meta.medicion,
  cerradoEn: meta.cerradoEn ?? null,
  avanceFinal: meta.avanceFinal ?? null,
  archivadoEn: meta.archivadoEn ?? null,
});
const aCheckIns = (filas: readonly (readonly string[])[]) => filas.map(([habitoId = '', fecha = '', estado = '']) => ({ habitoId, fecha, estado }));

describe('Metas (vectores-metas.json)', () => {
  it.each(vectores.periodo)('periodo $horizonte de $fecha', ({ horizonte, fecha, inicio, fin }) => {
    expect(periodoDe(horizonte as Horizonte, fecha)).toEqual({ inicio, fin });
  });

  it.each(vectores.avance)('$nombre', ({ meta, metas, checkIns, esperado }) => {
    const todas = (metas as readonly MetaDelVector[]).map(aMeta);
    const objetivo = todas.find((actual) => actual.id === meta);
    if (!objetivo) throw new Error('Vector sin la meta');
    expect(avanceDeMeta(objetivo, todas, aCheckIns(checkIns))).toBe(esperado);
  });

  it('se cierran las metas cuyo periodo terminó, con su % final', () => {
    const { hoy, metas, checkIns, esperado } = vectores.porCerrar;
    expect(metasPorCerrar((metas as readonly MetaDelVector[]).map(aMeta), aCheckIns(checkIns), hoy)).toEqual(esperado);
  });

  it.each(vectores.semanaARevisar)('revisión: $nombre', ({ hoy, semana }) => {
    expect(semanaARevisar(hoy)).toBe(semana);
  });

  it.each(vectores.semanaDeLasPrioridades)('prioridades: $nombre', ({ hoy, semana }) => {
    expect(semanaDeLasPrioridades(hoy)).toBe(semana);
  });
});

describe('Crear metas (HU-71)', () => {
  const base = { resultado: 'Ser constante', areaId: '00000000-0000-4000-8000-000000000001', horizonte: 'MENSUAL', padreId: null };

  it('sin medición pide cómo se mide', () => {
    expect(esquemaNuevaMeta.safeParse(base).error?.issues[0]?.message).toBe(MENSAJE_SIN_MEDICION);
    expect(esquemaNuevaMeta.safeParse({ ...base, medicion: { tipo: 'PROMEDIO_DE_HIJAS' } }).success).toBe(true);
  });

  it('el padre debe tener un horizonte mayor', () => {
    expect(validarPadre('MENSUAL', 'SEMANAL')).toBeNull();
    expect(validarPadre('SEMANAL', 'SEMANAL')).toBe(MENSAJE_PADRE_MENOR);
    expect(validarPadre('DIARIO', 'SEMANAL')).toBe(MENSAJE_PADRE_MENOR);
  });
});

describe('Revisión semanal (HU-40)', () => {
  it('guarda hasta 3 prioridades y descarta las vacías', () => {
    expect(esquemaRevision.parse({ funciono: 'Gimnasio temprano', noFunciono: '', prioridades: ['Dormir 7 h', '', 'Cerrar R1'] }).prioridades).toEqual(['Dormir 7 h', 'Cerrar R1']);
    expect(esquemaRevision.safeParse({ funciono: '', noFunciono: '', prioridades: ['a', 'b', 'c', 'd'] }).success).toBe(false);
  });

  it('resume por área los días cumplidos contra los planeados de la semana', () => {
    const resumen = resumenSemanalPorArea(
      [
        { id: 'salud', nombre: 'Salud' },
        { id: 'vacia', nombre: 'Sin hábitos' },
      ],
      [
        { id: 'gym', areaId: 'salud', nombre: 'Gimnasio', dias: [1, 3, 5], creadoEn: '2026-12-01' },
        { id: 'leer', areaId: 'salud', nombre: 'Leer', dias: [0, 1, 2, 3, 4, 5, 6], creadoEn: '2026-12-17' },
      ],
      aCheckIns([
        ['gym', '2026-12-14', 'HECHO'],
        ['gym', '2026-12-16', 'PARCIAL'],
        ['gym', '2026-12-18', 'NO_HECHO'],
        ['leer', '2026-12-17', 'HECHO'],
      ]),
      '2026-12-14',
    );
    expect(resumen).toEqual([
      {
        areaId: 'salud',
        nombre: 'Salud',
        habitos: [
          { habitoId: 'gym', nombre: 'Gimnasio', hechos: 2, planeados: 3 },
          { habitoId: 'leer', nombre: 'Leer', hechos: 1, planeados: 4 },
        ],
      },
    ]);
  });
});
