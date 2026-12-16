// Filas mínimas de Fuerza (spec 005) para las pruebas de integración.
import type { ClienteSupabase } from '@/shared/supabase/cliente.ts';
import { crearAreaYHabito, crearCheckIn } from './nucleo.ts';

export async function crearEjercicioDePrueba(cliente: ClienteSupabase, nombre = 'Sentadilla'): Promise<string> {
  const { data } = await cliente.from('ejercicio').insert({ nombre, grupo_muscular: 'PIERNA' }).select('id').single().throwOnError();
  return data.id;
}

export async function crearRutinaDePrueba(cliente: ClienteSupabase): Promise<{ readonly rutinaId: string; readonly ejercicioId: string }> {
  const ejercicioId = await crearEjercicioDePrueba(cliente);
  const { data } = await cliente.from('rutina').insert({ nombre: 'Pierna' }).select('id').single().throwOnError();
  await cliente.from('ejercicio_rutina').insert({ rutina_id: data.id, ejercicio_id: ejercicioId, orden: 0 }).throwOnError();
  return { rutinaId: data.id, ejercicioId };
}

export async function crearCheckInDeFuerza(cliente: ClienteSupabase): Promise<{ readonly checkInId: string; readonly ejercicioId: string; readonly rutinaId: string }> {
  const { habitoId } = await crearAreaYHabito(cliente);
  const checkInId = await crearCheckIn(cliente, habitoId);
  const { rutinaId, ejercicioId } = await crearRutinaDePrueba(cliente);
  return { checkInId, ejercicioId, rutinaId };
}
