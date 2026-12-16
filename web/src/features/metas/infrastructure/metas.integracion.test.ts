// @vitest-environment node
// Spec 015 contra Supabase local: metas enlazadas, cierre con % final, hijas al archivar y revisión semanal.
import { beforeAll, describe, expect, it } from 'vitest';
import { crearArea } from '@/features/areas/infrastructure/areas.ts';
import { supabase } from '@/shared/supabase/cliente.ts';
import { archivarMeta, cerrarMetas, crearMeta, guardarRevision, leerMetas, leerRevision } from './metas.ts';

describe('Metas y revisión en Supabase (spec 015)', () => {
  let areaId: string;
  let habitoId: string;

  beforeAll(async () => {
    const { error } = await supabase.auth.signUp({ email: `prueba-${crypto.randomUUID()}@lifeos.prueba`, password: 'clave-de-prueba-123' });
    if (error) throw error;
    areaId = (await crearArea({ nombre: 'Salud', icono: 'FUERZA', color: 'VERDE' })).id;
    habitoId = (await supabase.from('habito').insert({ area_id: areaId, tipo: 'FUERZA', accion: 'Gimnasio', dias: [1, 3, 5] }).select('id').single().throwOnError()).data.id;
  });

  it('HU-71: la semanal queda debajo de la mensual, en el periodo de su horizonte', async () => {
    await crearMeta({ resultado: '+5 kg en press de banca', areaId, horizonte: 'MENSUAL', padreId: null, medicion: { tipo: 'PROMEDIO_DE_HIJAS' } }, '2026-12-16');
    const mensual = (await leerMetas()).find((meta) => meta.horizonte === 'MENSUAL');
    await crearMeta({ resultado: '4 sesiones', areaId, horizonte: 'SEMANAL', padreId: mensual?.id ?? null, medicion: { tipo: 'CONTEO_CHECK_INS', habitoId, meta: 4 } }, '2026-12-16');
    const semanal = (await leerMetas()).find((meta) => meta.horizonte === 'SEMANAL');
    expect(semanal).toMatchObject({ padreId: mensual?.id, inicio: '2026-12-14', fin: '2026-12-20' });
    expect(mensual).toMatchObject({ inicio: '2026-12-01', fin: '2026-12-31' });
  });

  it('HU-71: la base no deja enlazar a una meta de igual horizonte', async () => {
    const semanal = (await leerMetas()).find((meta) => meta.horizonte === 'SEMANAL');
    await expect(crearMeta({ resultado: 'Otra semanal', areaId, horizonte: 'SEMANAL', padreId: semanal?.id ?? null, medicion: { tipo: 'PROMEDIO_DE_HIJAS' } }, '2026-12-16')).rejects.toMatchObject({
      code: 'P0001',
    });
  });

  it('HU-72: el cierre guarda el % final una sola vez', async () => {
    const semanal = (await leerMetas()).find((meta) => meta.horizonte === 'SEMANAL');
    if (!semanal) throw new Error('Sin meta semanal');
    await cerrarMetas([{ id: semanal.id, avanceFinal: 75 }]);
    await cerrarMetas([{ id: semanal.id, avanceFinal: 10 }]);
    expect((await leerMetas()).find((meta) => meta.id === semanal.id)).toMatchObject({ avanceFinal: 75 });
  });

  it('HU-71: archivar la mensual deja a la semanal sin padre, sin borrarla', async () => {
    const mensual = (await leerMetas()).find((meta) => meta.horizonte === 'MENSUAL');
    if (!mensual) throw new Error('Sin meta mensual');
    await archivarMeta(mensual.id);
    const metas = await leerMetas();
    expect(metas.find((meta) => meta.id === mensual.id)).toBeUndefined();
    expect(metas.find((meta) => meta.horizonte === 'SEMANAL')).toMatchObject({ padreId: null });
  });

  it('HU-40: la revisión se guarda una vez por semana y se puede corregir', async () => {
    await guardarRevision('2026-12-14', { funciono: 'Entrenar temprano', noFunciono: '', prioridades: ['Dormir 7 h'] });
    await guardarRevision('2026-12-14', { funciono: 'Entrenar temprano', noFunciono: 'Pantallas de noche', prioridades: ['Dormir 7 h', 'Cerrar R1'] });
    expect(await leerRevision('2026-12-14')).toEqual({ semana: '2026-12-14', funciono: 'Entrenar temprano', noFunciono: 'Pantallas de noche', prioridades: ['Dormir 7 h', 'Cerrar R1'] });
    expect(await leerRevision('2026-12-07')).toBeNull();
  });

  it('HU-40: más de 3 prioridades o una semana que no empieza en lunes no se guardan', async () => {
    await expect(guardarRevision('2026-12-21', { funciono: '', noFunciono: '', prioridades: ['a', 'b', 'c', 'd'] })).rejects.toMatchObject({ code: '23514' });
    await expect(guardarRevision('2026-12-22', { funciono: '', noFunciono: '', prioridades: [] })).rejects.toMatchObject({ code: '23514' });
  });
});
