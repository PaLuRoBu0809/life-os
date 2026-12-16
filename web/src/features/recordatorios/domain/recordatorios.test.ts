// La decisión vive en supabase/functions/_shared (la usa la Edge Function en Deno); aquí se prueba con los vectores.
import { describe, expect, it } from 'vitest';
import vectores from '../../../../../contracts/vectores-recordatorios.json';
import { aMinutos, decidirRecordatorios, enSilencio, momentoLocal } from '../../../../../supabase/functions/_shared/recordatorios/decidir.ts';

describe('decidirRecordatorios (vectores-recordatorios.json)', () => {
  it.each(vectores.casos)('$nombre', (caso) => {
    const decisiones = decidirRecordatorios({
      ahora: caso.ahora,
      usuarios: caso.usuarios,
      habitos: caso.habitos,
      checkIns: new Set(caso.checkIns),
      yaDecididos: new Set(caso.yaDecididos),
      enviadosHoy: new Map(Object.entries(caso.enviadosHoy)),
    });
    expect(decisiones.map(({ habitoId, resultado, fechaLocal, programadoPara }) => ({ habitoId, resultado, fechaLocal, programadoPara }))).toEqual(caso.esperado);
  });

  it('la carga lleva el plan y abre el check-in del hábito (HU-09)', () => {
    const [decision] = decidirRecordatorios({
      ahora: '2026-12-16T19:15:30Z',
      usuarios: [{ userId: 'u1', zonaHoraria: 'America/Bogota', limiteDiario: 4, silencioDesde: '22:00', silencioHasta: '07:00' }],
      habitos: [{ id: 'h1', userId: 'u1', hora: '14:15', dias: [3], titulo: 'Gimnasio', cuerpo: 'Si salgo de clase, entonces voy al gimnasio' }],
      checkIns: new Set(),
      yaDecididos: new Set(),
      enviadosHoy: new Map(),
    });
    expect(decision?.carga).toEqual({ titulo: 'Gimnasio', cuerpo: 'Si salgo de clase, entonces voy al gimnasio', url: '/check-in/h1' });
  });
});

describe('hora local y silencio', () => {
  it('convierte a la zona del usuario', () => {
    expect(momentoLocal(new Date('2026-12-16T19:15:30Z'), 'America/Bogota')).toEqual({ fecha: '2026-12-16', diaDeLaSemana: 3, minutos: 14 * 60 + 15 });
    expect(aMinutos('07:30:00')).toBe(450);
  });

  it('la franja 22:00–07:00 cruza la medianoche; desde = hasta es sin silencio', () => {
    expect(enSilencio(aMinutos('23:00'), '22:00', '07:00')).toBe(true);
    expect(enSilencio(aMinutos('06:59'), '22:00', '07:00')).toBe(true);
    expect(enSilencio(aMinutos('07:00'), '22:00', '07:00')).toBe(false);
    expect(enSilencio(aMinutos('12:00'), '00:00', '00:00')).toBe(false);
  });
});
