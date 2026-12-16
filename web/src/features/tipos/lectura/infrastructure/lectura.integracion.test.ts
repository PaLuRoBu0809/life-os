// @vitest-environment node
// Spec 008 contra Supabase local: el check-in de lectura se proyecta a sesion_lectura y mueve el avance del libro.
import { beforeAll, describe, expect, it } from 'vitest';
import { supabase } from '@/shared/supabase/cliente.ts';
import type { Json } from '@/shared/supabase/tipos.ts';
import { crearHabitoDeLectura } from '@/test/lectura.ts';
import { paginaActual, porcentajeLeido } from '../domain/calculos.ts';
import { crearLibro, leerLibros, marcarTerminado } from './lectura.ts';

describe('Lectura en Supabase (spec 008)', () => {
  let habitoId: string;
  let libroId: string;

  const guardar = (fecha: string, estado: 'HECHO' | 'NO_HECHO', datos: { readonly [clave: string]: Json }) =>
    supabase
      .from('check_in')
      .upsert({ habito_id: habitoId, fecha, estado, motivo_no_hecho: estado === 'NO_HECHO' ? 'TIEMPO' : null, datos }, { onConflict: 'habito_id,fecha,secuencia' })
      .select('id')
      .single();

  beforeAll(async () => {
    const { error } = await supabase.auth.signUp({ email: `prueba-${crypto.randomUUID()}@lifeos.prueba`, password: 'clave-de-prueba-123' });
    if (error) throw error;
    habitoId = await crearHabitoDeLectura(supabase);
    libroId = (await crearLibro({ titulo: 'Hábitos atómicos', autor: 'James Clear', paginasTotal: 320 })).id;
  });

  it('HU-30/31: la sesión del check-in mueve el avance (80 de 320 → 25 %)', async () => {
    const { error } = await guardar('2026-12-14', 'HECHO', { libroId, minutos: 25, paginaFinal: 80, ideaClave: 'Sistemas, no metas', capitulo: 'Cap. 1', citas: ['Uno no sube al nivel de sus metas'] });
    expect(error).toBeNull();
    const libro = (await leerLibros()).find((actual) => actual.id === libroId);
    expect(libro?.sesiones).toHaveLength(1);
    expect(libro?.sesiones[0]).toMatchObject({ fecha: '2026-12-14', minutos: 25, paginaFinal: 80, ideaClave: 'Sistemas, no metas', citas: ['Uno no sube al nivel de sus metas'] });
    expect(porcentajeLeido(paginaActual(libro?.sesiones ?? []), 320)).toBe(25);
  });

  it('editar el check-in actualiza la misma sesión y NO_HECHO la quita', async () => {
    await guardar('2026-12-15', 'HECHO', { libroId, minutos: 10, paginaFinal: 90 });
    await guardar('2026-12-15', 'HECHO', { libroId, minutos: 15, paginaFinal: 100 });
    let libro = (await leerLibros()).find((actual) => actual.id === libroId);
    expect(libro?.sesiones.map((sesion) => sesion.paginaFinal)).toEqual([80, 100]);
    expect((await guardar('2026-12-15', 'NO_HECHO', {})).error).toBeNull();
    libro = (await leerLibros()).find((actual) => actual.id === libroId);
    expect(libro?.sesiones.map((sesion) => sesion.paginaFinal)).toEqual([80]);
  });

  it('la base rechaza una página mayor que el total', async () => {
    const { error } = await guardar('2026-12-16', 'HECHO', { libroId, minutos: 10, paginaFinal: 400 });
    expect(error?.code).toBe('23514');
  });

  it('llegar a la última página marca el libro como terminado; se puede desmarcar', async () => {
    await guardar('2026-12-16', 'HECHO', { libroId, minutos: 30, paginaFinal: 320 });
    expect((await leerLibros()).find((actual) => actual.id === libroId)?.terminadoEn).toBe('2026-12-16');
    expect((await marcarTerminado(libroId, null)).terminadoEn).toBeNull();
  });
});
