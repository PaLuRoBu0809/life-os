// @vitest-environment node
// Spec 013 contra Supabase local: registro proyectado con desvío, conexiones sin bucles, repetidas ni ciclos.
import { beforeAll, describe, expect, it } from 'vitest';
import { crearArea } from '@/features/areas/infrastructure/areas.ts';
import { supabase } from '@/shared/supabase/cliente.ts';
import { nivelesDelGrafo, tiempoEnRoadmap, type Habilidad } from '../domain/habilidad.ts';
import { actualizarHabilidad, crearHabilidad, crearRelacion, leerHabilidades, leerRelaciones } from './habilidades.ts';

describe('Habilidad en Supabase (spec 013)', () => {
  let python: Habilidad;
  let numpy: Habilidad;
  let pytorch: Habilidad;
  let guitarra: Habilidad;
  let habitoId: string;

  beforeAll(async () => {
    const { error } = await supabase.auth.signUp({ email: `prueba-${crypto.randomUUID()}@lifeos.prueba`, password: 'clave-de-prueba-123' });
    if (error) throw error;
    const area = await crearArea({ nombre: 'Aprendizaje', icono: 'ESTUDIO', color: 'AZUL' });
    python = await crearHabilidad({ nombre: 'Python', nivelPercibido: 3, enRoadmap: true });
    numpy = await crearHabilidad({ nombre: 'NumPy', nivelPercibido: 2, enRoadmap: true });
    pytorch = await crearHabilidad({ nombre: 'PyTorch', nivelPercibido: 1, enRoadmap: true });
    guitarra = await crearHabilidad({ nombre: 'Guitarra', nivelPercibido: 1, enRoadmap: false });
    habitoId = (await supabase.from('habito').insert({ area_id: area.id, tipo: 'HABILIDAD', accion: 'Estudiar', dias: [1, 2, 3, 4, 5, 6, 0] }).select('id').single().throwOnError()).data.id;
  });

  it('HU-65 y HU-68: el registro se proyecta y el de fuera del roadmap queda como desvío', async () => {
    await supabase
      .from('check_in')
      .insert([
        { habito_id: habitoId, fecha: '2026-12-14', estado: 'HECHO', datos: { habilidadId: python.id, minutos: 240, dificultad: 3, aprendido: 'Agentes', fuente: 'CURSO', esRepaso: false, funciona: 'SI' } },
        { habito_id: habitoId, fecha: '2026-12-15', estado: 'HECHO', datos: { habilidadId: guitarra.id, minutos: 60, esRepaso: true } },
      ])
      .throwOnError();
    const habilidades = await leerHabilidades();
    const sesiones = habilidades.flatMap((habilidad) => habilidad.sesiones);
    expect(habilidades.find((habilidad) => habilidad.id === python.id)?.sesiones[0]).toMatchObject({ fecha: '2026-12-14', minutos: 240, dificultad: 3, aprendido: 'Agentes', enRoadmap: true });
    expect(habilidades.find((habilidad) => habilidad.id === guitarra.id)?.sesiones[0]).toMatchObject({ minutos: 60, esRepaso: true, enRoadmap: false });
    expect(tiempoEnRoadmap(sesiones, '2026-12-14', '2026-12-20').porcentaje).toBe(80);
  });

  it('el desvío es una foto del momento: cambiar la habilidad después no reescribe el pasado', async () => {
    await actualizarHabilidad(guitarra.id, { enRoadmap: true });
    const leida = (await leerHabilidades()).find((habilidad) => habilidad.id === guitarra.id);
    expect(leida?.enRoadmap).toBe(true);
    expect(leida?.sesiones[0]?.enRoadmap).toBe(false);
  });

  it('HU-65: minutos negativos o dificultad fuera de 1–5 no se guardan', async () => {
    for (const [fecha, datos] of [
      ['2026-12-10', { habilidadId: python.id, minutos: -5, esRepaso: false }],
      ['2026-12-11', { habilidadId: python.id, minutos: 30, dificultad: 6, esRepaso: false }],
    ] as const) {
      const { error } = await supabase.from('check_in').insert({ habito_id: habitoId, fecha, estado: 'HECHO', datos });
      expect(error?.code).toBe('23514');
    }
  });

  it('No hecho borra el registro proyectado', async () => {
    await supabase.from('check_in').update({ estado: 'NO_HECHO', motivo_no_hecho: 'TIEMPO' }).eq('habito_id', habitoId).eq('fecha', '2026-12-15').throwOnError();
    const leida = (await leerHabilidades()).find((habilidad) => habilidad.id === guitarra.id);
    expect(leida?.sesiones).toHaveLength(0);
  });

  it('HU-66: Python → NumPy → PyTorch queda en ese orden', async () => {
    await crearRelacion(python.id, numpy.id);
    await crearRelacion(numpy.id, pytorch.id);
    const niveles = nivelesDelGrafo(await leerHabilidades(), await leerRelaciones());
    expect(niveles.map((nivel) => nivel.map((habilidad) => habilidad.nombre))).toEqual([['Guitarra', 'Python'], ['NumPy'], ['PyTorch']]);
  });

  it('HU-66: la base rechaza conectar consigo misma, repetir o cerrar un ciclo', async () => {
    await expect(crearRelacion(python.id, python.id)).rejects.toMatchObject({ code: 'P0001' });
    await expect(crearRelacion(python.id, numpy.id)).rejects.toMatchObject({ code: '23505' });
    await expect(crearRelacion(pytorch.id, python.id)).rejects.toMatchObject({ code: 'P0001' });
    expect(await leerRelaciones()).toHaveLength(2);
  });
});
