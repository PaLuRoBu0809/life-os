import { describe, expect, it } from 'vitest';
import vectoresFuerza from '../../../../../../contracts/vectores-fuerza.json';
import vectoresPlan from '../../../../../../contracts/vectores-plan-fuerza.json';
import { calcularDeltaPct, calcularSerieDeEjercicio, MENSAJE_LINEA_BASE, sugerirCarga, validarSerie } from './calculos.ts';
import { formatearSegundos, segundosRestantes, segundosTranscurridos } from './descanso.ts';
import { esquemaNuevaRutina, esquemaNuevoEjercicio, CONFIG_POR_DEFECTO } from './ejercicio.ts';
import { compararConPlan, planDesdeSeries, proponerPlan, propuestaSinPlan, validarPlan } from './plan.ts';
import { formatearDelta, resumirEjercicio } from './resumen.ts';
import { adoptarPlanDeHoy, construirSesionPorGuardar, duracionEnMinutos, iniciarSesion, quitarSerie, registrarSerie, terminarDescanso, totalDeSeries } from './sesion.ts';
import { tipoFuerza } from './tipo.ts';

describe('vectores-fuerza: volumen, 1RM y sugerencia (HU-20, HU-21)', () => {
  it.each(vectoresFuerza.casos)('$nombre', ({ series, esperado }) => {
    expect(calcularSerieDeEjercicio(series)).toEqual(esperado);
  });

  it.each(vectoresFuerza.comparativa)('comparativa: $nombre', ({ antes, hoy, esperado }) => {
    expect(calcularDeltaPct(antes, hoy)).toBe(esperado.deltaPct);
  });

  it('sin series no hay sugerencia; RIR 2 suma una repetición', () => {
    expect(sugerirCarga([])).toBeNull();
    expect(sugerirCarga([{ pesoKg: 50, repeticiones: 8, rir: 2 }])).toEqual({ tipo: 'SUMAR_REPETICION', pesoKg: 50 });
  });

  it('valida peso negativo y 0 repeticiones (criterio 8)', () => {
    expect(validarSerie({ pesoKg: -5, repeticiones: 8 })).toBe('El peso no puede ser negativo');
    expect(validarSerie({ pesoKg: 50, repeticiones: 0 })).toBe('Las repeticiones deben ser al menos 1');
    expect(validarSerie({ pesoKg: 0, repeticiones: 10 })).toBeNull();
  });
});

describe('vectores-plan-fuerza: real contra plan y propuesta (HU-58, HU-59)', () => {
  it.each(vectoresPlan.casos)('$nombre', ({ plan, rango, incrementoKg, series, esperado }) => {
    const comparacion = compararConPlan(plan, series);
    expect(comparacion.series).toEqual(esperado.series);
    expect(comparacion.porcentajeSeriesQueCumplen).toBe(esperado.porcentajeSeriesQueCumplen);
    expect(proponerPlan(plan, rango, incrementoKg, series)).toEqual(esperado.propuesta);
  });

  it('sin series: 0 % y repite el plan', () => {
    expect(compararConPlan({ pesoKg: 40, repeticiones: 8 }, []).porcentajeSeriesQueCumplen).toBe(0);
  });

  it('valida el plan escrito (criterio 14) y propone desde las series si no había plan', () => {
    expect(validarPlan({ pesoKg: 0, repeticiones: 5 })).toBe('El peso del plan debe ser mayor que 0');
    expect(validarPlan({ pesoKg: 40, repeticiones: 0 })).toBe('Las repeticiones del plan deben ser al menos 1');
    expect(validarPlan({ pesoKg: 47.5, repeticiones: 5 })).toBeNull();
    expect(planDesdeSeries([{ pesoKg: 40, repeticiones: 10 }, { pesoKg: 45, repeticiones: 6 }])).toEqual({ pesoKg: 45, repeticiones: 6 });
    expect(planDesdeSeries([{ pesoKg: 0, repeticiones: 10 }])).toBeNull();
    const rango = { repeticionesMin: 6, repeticionesMax: 12 };
    expect(propuestaSinPlan([{ pesoKg: 60, repeticiones: 8 }], rango, 2.5)).toEqual({ tipo: 'SUMAR_REPETICION', pesoKg: 60, repeticiones: 9 });
    expect(propuestaSinPlan([{ pesoKg: 60, repeticiones: 12 }], rango, 2.5)).toEqual({ tipo: 'SUBIR_PESO', pesoKg: 62.5, repeticiones: 6 });
    expect(propuestaSinPlan([], rango, 2.5)).toBeNull();
  });
});

describe('resumen de la sesión (HU-50, criterio 11)', () => {
  const hoy = [
    { pesoKg: 60, repeticiones: 8, rir: 3 },
    { pesoKg: 62.5, repeticiones: 8, rir: 2 },
    { pesoKg: 62.5, repeticiones: 7, rir: 1 },
  ];

  it('compara 1RM y volumen con la sesión anterior y cuenta los días', () => {
    const resumen = resumirEjercicio(hoy, { fecha: '2026-12-11', series: [{ pesoKg: 60, repeticiones: 8, rir: 3 }] }, '2026-12-15');
    expect(resumen).toEqual({ unoRmKg: 79.2, unoRmDeltaPct: 4.2, volumenKg: 1417.5, volumenDeltaPct: 195.3, diasDesdeAnterior: 4, lineaBase: false });
    expect(formatearDelta(4.2)).toBe('+4,2 %');
    expect(formatearDelta(-7.9)).toBe('−7,9 %');
  });

  it('la primera sesión es la línea base, sin %', () => {
    expect(resumirEjercicio(hoy, null, '2026-12-15')).toMatchObject({ lineaBase: true, unoRmDeltaPct: null, volumenDeltaPct: null });
    expect(MENSAJE_LINEA_BASE).toBe(vectoresFuerza.comparativa[2]?.esperado.mensaje);
  });
});

describe('descanso por marca de tiempo (HU-60, criterio 7)', () => {
  it('el tiempo sale de la marca de inicio, aunque la app se haya dormido', () => {
    const inicio = 1_000_000;
    expect(segundosTranscurridos(inicio, inicio + 95_400)).toBe(95);
    expect(segundosRestantes(inicio, 150, inicio + 95_400)).toBe(55);
    expect(segundosRestantes(inicio, 150, inicio + 600_000)).toBe(-450);
    expect(formatearSegundos(150)).toBe('2:30');
    expect(formatearSegundos(-12)).toBe('+0:12');
  });
});

describe('sesión en curso (spec 005)', () => {
  it('registra series con el descanso real, adopta planes y arma lo que se guarda', () => {
    const inicio = 0;
    let sesion = iniciarSesion('habito', 'rutina', '2026-12-15', inicio);
    sesion = registrarSerie(sesion, 'sentadilla', { id: 's1', pesoKg: 60, repeticiones: 8, rir: 3 }, 150, 60_000);
    expect(sesion.descanso).toEqual({ ejercicioId: 'sentadilla', inicioMs: 60_000, duracionSegundos: 150 });
    sesion = registrarSerie(sesion, 'sentadilla', { id: 's2', pesoKg: 62.5, repeticiones: 8, rir: 2 }, 150, 220_000);
    sesion = registrarSerie(sesion, 'press', { id: 's3', pesoKg: 40, repeticiones: 10, rir: null }, 120, 400_000);
    sesion = quitarSerie(sesion, 'press', 's3');
    sesion = adoptarPlanDeHoy(terminarDescanso(sesion), 'sentadilla', { pesoKg: 60, repeticiones: 8 });
    expect(sesion.series.sentadilla?.map((serie) => serie.descansoSegundos)).toEqual([null, 160]);
    expect(totalDeSeries(sesion)).toBe(2);
    expect(sesion.descanso).toBeNull();
    expect(duracionEnMinutos(sesion, 2_700_000)).toBe(45);

    const porGuardar = construirSesionPorGuardar(
      sesion,
      { energia: 4, esfuerzo: 8, nota: ' Buena sesión ', planesConfirmados: { sentadilla: { pesoKg: 62.5, repeticiones: 9, origen: 'PROPUESTA_CONFIRMADA' } }, planesUsados: ['p1'] },
      2_700_000,
      null,
    );
    expect(porGuardar).toMatchObject({
      estado: 'HECHO',
      energia: 4,
      esfuerzo: 8,
      reflexion: { nota: 'Buena sesión' },
      datos: { rutinaId: 'rutina', duracionMinutos: 45 },
      planesUsados: ['p1'],
      planesNuevos: [{ ejercicioId: 'sentadilla', pesoKg: 62.5, repeticiones: 9, origen: 'PROPUESTA_CONFIRMADA' }],
    });
    expect(porGuardar.series.map((serie) => serie.orden)).toEqual([0, 1]);
  });
});

describe('ejercicios y rutinas (HU-19)', () => {
  it('trae 6–12 reps, +2,5 kg y 2:30 por defecto y valida el rango', () => {
    expect(esquemaNuevoEjercicio.safeParse({ nombre: 'Sentadilla', grupoMuscular: 'PIERNA', ...CONFIG_POR_DEFECTO }).success).toBe(true);
    expect(esquemaNuevoEjercicio.safeParse({ nombre: 'Sentadilla', grupoMuscular: 'PIERNA', ...CONFIG_POR_DEFECTO, repsMin: 12, repsMax: 6 }).success).toBe(false);
    expect(esquemaNuevaRutina.safeParse({ nombre: 'Pierna', ejercicios: [] }).error?.issues[0]?.message).toBe('Agrega al menos un ejercicio');
  });
});

describe('módulo Fuerza (ADR 0011)', () => {
  const checkIn = (fecha: string) => ({ fecha, estado: 'HECHO' as const, energia: null, esfuerzo: null, datos: null });

  it('KPI: sesiones de la semana contra la meta', () => {
    const entrada = { checkIns: [checkIn('2026-12-10'), checkIn('2026-12-14')], config: {}, hoy: '2026-12-15', metaSemanal: 3 };
    expect(tipoFuerza.calcularKpiPrincipal(entrada)).toMatchObject({ valor: 2, meta: 3, unidad: 'sesiones', direccion: 'MAS' });
  });

  it('avisa después de 7 días sin entrenar', () => {
    const entrada = { checkIns: [checkIn('2026-12-05')], config: {}, hoy: '2026-12-15', metaSemanal: 3 };
    expect(tipoFuerza.reglasDeAlerta[0]?.evaluar(entrada)).toContain('10 días');
    expect(tipoFuerza.reglasDeAlerta[0]?.evaluar({ ...entrada, checkIns: [checkIn('2026-12-12')] })).toBeNull();
    expect(tipoFuerza.esquemaDatos.safeParse({ rutinaId: crypto.randomUUID(), duracionMinutos: 50 }).success).toBe(true);
  });
});
