// Filas mínimas del núcleo (spec 002) para las pruebas de integración.
import type { ClienteSupabase } from '@/shared/supabase/cliente.ts';
import type { Database } from '@/shared/supabase/tipos.ts';

type Tablas = Database['public']['Tables'];
export type FilaObjetivo = Tablas['objetivo']['Insert'];

export async function crearArea(cliente: ClienteSupabase, nombre = 'Salud'): Promise<string> {
  const { data } = await cliente.from('area').insert({ nombre }).select('id').single().throwOnError();
  return data.id;
}

export async function crearObjetivo(
  cliente: ClienteSupabase,
  areaId: string,
  cambios: Partial<FilaObjetivo> = {},
): Promise<string> {
  const { data } = await cliente
    .from('objetivo')
    .insert({
      area_id: areaId,
      resultado: 'Entrenar 3 veces por semana',
      horizonte: 'SEMANAL',
      periodo_inicio: '2026-12-14',
      periodo_fin: '2026-12-20',
      ...cambios,
    })
    .select('id')
    .single()
    .throwOnError();
  return data.id;
}

export async function crearHabito(cliente: ClienteSupabase, areaId: string): Promise<string> {
  const { data } = await cliente
    .from('habito')
    .insert({ area_id: areaId, tipo: 'FUERZA', accion: 'Ir al gimnasio', dias: [1, 3, 5] })
    .select('id')
    .single()
    .throwOnError();
  return data.id;
}

export async function crearCheckIn(cliente: ClienteSupabase, habitoId: string, fecha = '2026-12-15'): Promise<string> {
  const { data } = await cliente
    .from('check_in')
    .insert({ habito_id: habitoId, fecha, estado: 'HECHO' })
    .select('id')
    .single()
    .throwOnError();
  return data.id;
}

/** Área + hábito del usuario, la base de casi todas las pruebas. */
export async function crearAreaYHabito(cliente: ClienteSupabase): Promise<{ readonly areaId: string; readonly habitoId: string }> {
  const areaId = await crearArea(cliente);
  const habitoId = await crearHabito(cliente, areaId);
  return { areaId, habitoId };
}
