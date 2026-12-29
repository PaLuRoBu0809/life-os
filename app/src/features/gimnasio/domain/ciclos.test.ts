import { sumarDias } from '@/shared/fechas/momento';

import { recorrerCiclo, type DiaDeCiclo } from './ciclo';
import { agruparCiclos, ciclosCompletosDesde, colorDelDia } from './ciclos';
import { planearFalta, type Falta, type OpcionDeFalta } from './faltas';

const PASOS = ['torso', 'pierna', null];
const LUNES = '2026-12-07';
const dia = (cuantos: number) => sumarDias(LUNES, cuantos);

const empezar = (orden = 1): DiaDeCiclo => ({
  fecha: LUNES,
  vuelta: 1,
  orden,
  total: PASOS.length,
  rutinaId: PASOS[orden - 1] ?? null,
  estado: 'hecho',
  recupera: null,
});
const recorrer = (fijados: readonly DiaDeCiclo[], hasta = 8) =>
  recorrerCiclo(PASOS, fijados, dia(hasta), sumarDias);
const hacer = (dias: readonly DiaDeCiclo[], ...cuales: readonly number[]) =>
  dias.map((uno) =>
    cuales.some((cual) => dia(cual) === uno.fecha) ? { ...uno, estado: 'hecho' as const } : uno,
  );

/** Se faltó el segundo día y al tercero se decide qué hacer. */
function faltarElSegundo(opcion: OpcionDeFalta) {
  const dias = recorrer([empezar()]);
  const plan = planearFalta(opcion, PASOS, [dias[1] as Falta], dias.slice(2));
  if (!plan) throw new Error('Esa opción debía poderse.');
  return recorrer([empezar(), ...plan.pasados, ...plan.fijados]);
}

describe('ciclos completos (HU-GYM-18 y 20)', () => {
  it('hacer todos los entrenos completa el ciclo, aunque falten sus descansos', () => {
    const [primero, segundo] = agruparCiclos(hacer(recorrer([empezar()]), 1), dia(1));
    expect(primero).toMatchObject({ cumplidos: 2, terminado: true, completo: true });
    expect(segundo).toMatchObject({ cumplidos: 0, terminado: false, completo: false });
  });

  it('recuperar en un descanso cuenta como hecho', () => {
    const dias = faltarElSegundo('recuperar');
    expect(agruparCiclos(dias, dia(2))[0]).toMatchObject({ cumplidos: 1, terminado: false });
    const hechos = hacer(dias, 2);
    const [ciclo] = agruparCiclos(hechos, dia(3));
    expect(ciclo).toMatchObject({ cumplidos: 2, recuperados: 1, completo: true });
    expect(ciclo?.entrenos).toHaveLength(2);
    expect(colorDelDia(hechos[1] as DiaDeCiclo, hechos, dia(3))).toBe('recuperado');
  });

  it('correr el ciclo y hacerlo después no resta un entreno', () => {
    const dias = hacer(faltarElSegundo('correr'), 2);
    const [ciclo] = agruparCiclos(dias, dia(3));
    expect(ciclo).toMatchObject({ cumplidos: 2, recuperados: 0, completo: true });
    // El mapa sí dice qué día se faltó.
    expect(colorDelDia(dias[1] as DiaDeCiclo, dias, dia(3))).toBe('faltado');
  });

  it('saltar un entreno deja el ciclo sin completar, y resta una sola vez', () => {
    const [ciclo] = agruparCiclos(faltarElSegundo('saltar'), dia(3));
    expect(ciclo).toMatchObject({ cumplidos: 1, terminado: true, completo: false });
    expect(ciclo?.entrenos.map(({ comoFue }) => comoFue)).toEqual(['hecho', 'faltado']);
  });

  it('un ciclo empezado a la mitad no cuenta para la meta', () => {
    const [ciclo] = agruparCiclos(recorrer([empezar(2)]), dia(2));
    expect(ciclo).toMatchObject({ cumplidos: 1, terminado: true, completo: false });
  });

  it('cuenta los que se terminaron desde que empezó la meta', () => {
    const ciclos = agruparCiclos(hacer(recorrer([empezar()]), 1, 3, 4), dia(5));
    expect(ciclosCompletosDesde(ciclos, LUNES)).toBe(2);
    expect(ciclosCompletosDesde(ciclos, dia(2))).toBe(1);
    expect(ciclosCompletosDesde(ciclos, dia(5))).toBe(0);
  });
});
