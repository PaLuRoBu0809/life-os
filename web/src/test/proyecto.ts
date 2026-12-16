// Filas mínimas de Proyecto (spec 012) para las pruebas de integración.
import type { ClienteSupabase } from '@/shared/supabase/cliente.ts';
import { crearArea } from './nucleo.ts';

export async function crearProyectoDePrueba(cliente: ClienteSupabase): Promise<{ readonly proyectoId: string; readonly areaId: string }> {
  const areaId = await crearArea(cliente, 'Negocio');
  const { data } = await cliente.from('proyecto').insert({ area_id: areaId, nombre: 'Life OS' }).select('id').single().throwOnError();
  return { proyectoId: data.id, areaId };
}

export async function crearIndicadorDePrueba(cliente: ClienteSupabase): Promise<{ readonly indicadorId: string; readonly proyectoId: string }> {
  const { proyectoId } = await crearProyectoDePrueba(cliente);
  const { data } = await cliente
    .from('indicador_avance')
    .insert({ proyecto_id: proyectoId, nombre: 'Horas profundas', formula: { fuente: 'HORAS_PROFUNDAS' }, meta: 8 })
    .select('id')
    .single()
    .throwOnError();
  return { indicadorId: data.id, proyectoId };
}

export async function crearCheckInDeProyecto(cliente: ClienteSupabase): Promise<{ readonly checkInId: string; readonly proyectoId: string }> {
  const { proyectoId, areaId } = await crearProyectoDePrueba(cliente);
  const { data: habito } = await cliente.from('habito').insert({ area_id: areaId, tipo: 'PROYECTO', accion: 'Avanzar en Life OS', dias: [1, 2, 3, 4, 5] }).select('id').single().throwOnError();
  const { data } = await cliente.from('check_in').insert({ habito_id: habito.id, fecha: '2026-12-15', estado: 'HECHO' }).select('id').single().throwOnError();
  return { checkInId: data.id, proyectoId };
}
