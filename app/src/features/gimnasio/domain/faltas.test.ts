import { sumarDias } from '@/shared/fechas/momento';

import { diaEn, recorrerCiclo, type DiaDeCiclo, type Paso } from './ciclo';
import { buscarFaltas, planearFalta, sugerirParaFalta, vanDosFaltasSeguidas } from './faltas';

// Torso, Pierna, Descanso, Descanso, desde el lunes 14.
const PASOS: readonly Paso[] = ['torso', 'pierna', null, null];
const LUNES = diaEn(PASOS, '2026-12-14', { vuelta: 1, orden: 1 });
const recorrer = (hasta: string, fijados: readonly DiaDeCiclo[] = [LUNES], pasos = PASOS) =>
  recorrerCiclo(pasos, fijados, hasta, sumarDias);
const ver = (dias: readonly DiaDeCiclo[]) =>
  dias.map(({ fecha, rutinaId }) => `${fecha.slice(8)} ${rutinaId ?? 'descanso'}`);
const hecho = { ...LUNES, estado: 'hecho' as const };

/** El ciclo después de aplicar una opción el miércoles 16, habiendo faltado el martes a Pierna. */
function aplicar(opcion: 'correr' | 'recuperar' | 'saltar', pasos = PASOS) {
  const dias = recorrer('2026-12-24', [hecho], pasos);
  const faltas = buscarFaltas(pasos, dias, '2026-12-16');
  const plan = planearFalta(
    opcion,
    pasos,
    faltas,
    dias.filter(({ fecha }) => fecha >= '2026-12-16'),
  );
  if (!plan) return null;
  const fijados = [hecho, ...plan.pasados, ...plan.fijados];
  return recorrer('2026-12-20', fijados, pasos).slice(1);
}

describe('buscar faltas (HU-GYM-17)', () => {
  it('la de ayer, si no se hizo ni se decidió', () => {
    const dias = recorrer('2026-12-16', [hecho]);
    expect(ver(buscarFaltas(PASOS, dias, '2026-12-16'))).toEqual(['15 pierna']);
  });

  it('todas las que quedaron sin decidir, sin contar descansos', () => {
    expect(ver(buscarFaltas(PASOS, recorrer('2026-12-19'), '2026-12-19'))).toEqual([
      '14 torso',
      '15 pierna',
      '18 torso',
    ]);
  });

  it('nada si hoy ya se entrenó, o si ya se decidió', () => {
    const hoy = diaEn(PASOS, '2026-12-15', { vuelta: 1, orden: 2 });
    expect(
      buscarFaltas(PASOS, recorrer('2026-12-15', [LUNES, { ...hoy, estado: 'hecho' }]), hoy.fecha),
    ).toEqual([]);
    const dias = recorrer('2026-12-15', [{ ...LUNES, estado: 'saltado' }]);
    expect(buscarFaltas(PASOS, dias, hoy.fecha)).toEqual([]);
  });

  it('nada si la persona rehízo el ciclo o lo siguió desde otro paso', () => {
    const otroPaso = diaEn(PASOS, '2026-12-15', { vuelta: 1, orden: 3 });
    const dias = recorrer('2026-12-15', [LUNES, otroPaso]);
    expect(buscarFaltas(PASOS, dias, '2026-12-15')).toEqual([]);
    const otros = ['torso', 'brazo', null] as const;
    const nuevo = diaEn(otros, '2026-12-15', { vuelta: 1, orden: 2 });
    expect(buscarFaltas(otros, recorrer('2026-12-15', [LUNES, nuevo], otros), nuevo.fecha)).toEqual(
      [],
    );
  });
});

describe('qué cambia con cada opción', () => {
  it('correr todo un día', () =>
    expect(ver(aplicar('correr') ?? [])).toEqual([
      '15 pierna',
      '16 pierna',
      '17 descanso',
      '18 descanso',
      '19 torso',
      '20 pierna',
    ]));

  it('en lugar de un descanso: el resto queda igual', () => {
    const dias = aplicar('recuperar') ?? [];
    expect(ver(dias)).toEqual([
      '15 pierna',
      '16 pierna',
      '17 descanso',
      '18 torso',
      '19 pierna',
      '20 descanso',
    ]);
    expect(dias[0]?.estado).toBe('faltado');
    expect(dias[1]?.recupera).toBe('2026-12-15');
  });

  it('si antes del descanso venía otro entreno, ese se corre un día', () => {
    const pasos = ['torso', 'pierna', 'brazo', null];
    expect(ver(aplicar('recuperar', pasos) ?? [])).toEqual([
      '15 pierna',
      '16 pierna',
      '17 brazo',
      '18 torso',
      '19 pierna',
      '20 brazo',
    ]);
  });

  it('saltarla deja el ciclo como iba', () => {
    const dias = aplicar('saltar') ?? [];
    expect(ver(dias).slice(0, 4)).toEqual(['15 pierna', '16 descanso', '17 descanso', '18 torso']);
    expect(dias[0]?.estado).toBe('saltado');
  });

  it('sin descansos en el ciclo no se puede recuperar', () =>
    expect(aplicar('recuperar', ['torso', 'pierna', 'brazo'])).toBeNull());
});

describe('cuál se sugiere', () => {
  const falta = { ...LUNES, rutinaId: 'torso' };
  const descanso = diaEn(PASOS, '2026-12-16', { vuelta: 1, orden: 3 });
  const entreno = diaEn(PASOS, '2026-12-15', { vuelta: 1, orden: 2 });
  it.each([
    ['venía un descanso', [falta], descanso, false, 'recuperar'],
    ['venía otro entreno', [falta], entreno, false, 'correr'],
    ['energía baja', [falta], descanso, true, 'saltar'],
    ['tres faltas, aun con energía baja', [falta, falta, falta], descanso, true, 'correr'],
  ])('%s', (_, faltas, siguiente, baja, opcion) =>
    expect(sugerirParaFalta(faltas, siguiente, baja).opcion).toBe(opcion),
  );
});

describe('no falles dos veces seguidas (HU-GYM-18)', () => {
  it('avisa con las dos últimas sin hacer, si hoy hay entreno', () => {
    expect(vanDosFaltasSeguidas(recorrer('2026-12-18'), '2026-12-18')).toBe(true);
    expect(vanDosFaltasSeguidas(recorrer('2026-12-16'), '2026-12-16')).toBe(false);
    expect(vanDosFaltasSeguidas(recorrer('2026-12-18', [hecho]), '2026-12-18')).toBe(false);
  });

  it('una recuperada cuenta como hecha', () => {
    const dias = recorrer('2026-12-18', [
      LUNES,
      { ...diaEn(PASOS, '2026-12-15', { vuelta: 1, orden: 2 }), estado: 'faltado' },
      {
        ...diaEn(PASOS, '2026-12-16', { vuelta: 1, orden: 3 }),
        rutinaId: 'pierna',
        estado: 'hecho',
        recupera: '2026-12-15',
      },
    ]);
    expect(vanDosFaltasSeguidas(dias, '2026-12-18')).toBe(false);
  });
});
