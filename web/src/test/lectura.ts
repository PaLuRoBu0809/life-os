// Filas mínimas de Lectura (spec 008) para las pruebas de integración.
import type { ClienteSupabase } from '@/shared/supabase/cliente.ts';
import { crearArea } from './nucleo.ts';

export async function crearLibroDePrueba(cliente: ClienteSupabase, paginasTotal = 320): Promise<string> {
  const { data } = await cliente.from('libro').insert({ titulo: 'Hábitos atómicos', paginas_total: paginasTotal }).select('id').single().throwOnError();
  return data.id;
}

export async function crearHabitoDeLectura(cliente: ClienteSupabase): Promise<string> {
  const areaId = await crearArea(cliente, 'Mente');
  const { data } = await cliente
    .from('habito')
    .insert({ area_id: areaId, tipo: 'LECTURA', accion: 'Leer 20 minutos', dias: [0, 1, 2, 3, 4, 5, 6] })
    .select('id')
    .single()
    .throwOnError();
  return data.id;
}

/** Check-in de lectura sin datos del tipo (no crea sesión) y un libro, para insertar sesiones a mano. */
export async function crearCheckInDeLectura(cliente: ClienteSupabase): Promise<{ readonly checkInId: string; readonly libroId: string }> {
  const habitoId = await crearHabitoDeLectura(cliente);
  const { data } = await cliente.from('check_in').insert({ habito_id: habitoId, fecha: '2026-12-15', estado: 'HECHO' }).select('id').single().throwOnError();
  return { checkInId: data.id, libroId: await crearLibroDePrueba(cliente) };
}
