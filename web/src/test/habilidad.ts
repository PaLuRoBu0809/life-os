// Filas mínimas de Habilidad (spec 013) para las pruebas de integración.
import type { ClienteSupabase } from '@/shared/supabase/cliente.ts';
import { crearArea } from './nucleo.ts';

export async function crearHabilidadDePrueba(cliente: ClienteSupabase, nombre = 'Python', enRoadmap = true): Promise<string> {
  const { data } = await cliente.from('habilidad').insert({ nombre, en_roadmap: enRoadmap }).select('id').single().throwOnError();
  return data.id;
}

export async function crearCheckInDeHabilidad(cliente: ClienteSupabase): Promise<{ readonly checkInId: string; readonly habilidadId: string }> {
  const areaId = await crearArea(cliente, 'Aprendizaje');
  const habilidadId = await crearHabilidadDePrueba(cliente);
  const { data: habito } = await cliente.from('habito').insert({ area_id: areaId, tipo: 'HABILIDAD', accion: 'Estudiar', dias: [1, 2, 3, 4, 5] }).select('id').single().throwOnError();
  const { data } = await cliente.from('check_in').insert({ habito_id: habito.id, fecha: '2026-12-15', estado: 'HECHO' }).select('id').single().throwOnError();
  return { checkInId: data.id, habilidadId };
}
