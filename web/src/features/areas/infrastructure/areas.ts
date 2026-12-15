import { supabase } from '@/shared/supabase/cliente.ts';
import { leerColor, leerIcono, type Area, type NuevaArea } from '../domain/area.ts';

const COLUMNAS = 'id, nombre, icono, color' as const;

interface FilaArea {
  readonly id: string;
  readonly nombre: string;
  readonly icono: string | null;
  readonly color: string | null;
}

const aDominio = (fila: FilaArea): Area => ({
  id: fila.id,
  nombre: fila.nombre,
  icono: leerIcono(fila.icono),
  color: leerColor(fila.color),
});

/** Áreas sin archivar, en el orden en que se crearon. */
export async function leerAreas(): Promise<readonly Area[]> {
  const { data, error } = await supabase
    .from('area')
    .select(COLUMNAS)
    .is('archivada_en', null)
    .order('creado_en', { ascending: true });
  if (error) throw error;
  return data.map(aDominio);
}

/** El id se genera en el cliente (ADR 0006): reintentar no duplica. */
export async function crearArea(nueva: NuevaArea): Promise<Area> {
  const { data, error } = await supabase
    .from('area')
    .insert({ id: crypto.randomUUID(), nombre: nueva.nombre, icono: nueva.icono, color: nueva.color })
    .select(COLUMNAS)
    .single();
  if (error) throw error;
  return aDominio(data);
}
