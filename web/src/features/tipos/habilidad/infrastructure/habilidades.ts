import { supabase } from '@/shared/supabase/cliente.ts';
import type { Habilidad, NuevaHabilidad, Relacion, SesionDeHabilidad } from '../domain/habilidad.ts';

const COLUMNAS_HABILIDAD = 'id, nombre, nivel_percibido, en_roadmap, sesion_habilidad(check_in_id, minutos, dificultad, aprendido, es_repaso, en_roadmap, check_in(fecha))' as const;

interface FilaSesion {
  readonly check_in_id: string;
  readonly minutos: number;
  readonly dificultad: number | null;
  readonly aprendido: string | null;
  readonly es_repaso: boolean;
  readonly en_roadmap: boolean;
  readonly check_in: { readonly fecha: string } | null;
}

interface FilaHabilidad {
  readonly id: string;
  readonly nombre: string;
  readonly nivel_percibido: number;
  readonly en_roadmap: boolean;
  readonly sesion_habilidad: readonly FilaSesion[];
}

const sesionADominio = (fila: FilaSesion): SesionDeHabilidad => ({
  checkInId: fila.check_in_id,
  fecha: fila.check_in?.fecha ?? '',
  minutos: fila.minutos,
  dificultad: fila.dificultad,
  aprendido: fila.aprendido,
  esRepaso: fila.es_repaso,
  enRoadmap: fila.en_roadmap,
});

const habilidadADominio = (fila: FilaHabilidad): Habilidad => ({
  id: fila.id,
  nombre: fila.nombre,
  nivelPercibido: fila.nivel_percibido,
  enRoadmap: fila.en_roadmap,
  sesiones: fila.sesion_habilidad.map(sesionADominio).sort((a, b) => a.fecha.localeCompare(b.fecha)),
});

export async function leerHabilidades(): Promise<readonly Habilidad[]> {
  const { data, error } = await supabase.from('habilidad').select(COLUMNAS_HABILIDAD).order('nombre');
  if (error) throw error;
  return data.map(habilidadADominio);
}

export async function crearHabilidad(nueva: NuevaHabilidad): Promise<Habilidad> {
  const { data, error } = await supabase
    .from('habilidad')
    .insert({ id: crypto.randomUUID(), nombre: nueva.nombre.trim(), nivel_percibido: nueva.nivelPercibido, en_roadmap: nueva.enRoadmap })
    .select(COLUMNAS_HABILIDAD)
    .single();
  if (error) throw error;
  return habilidadADominio(data);
}

export async function actualizarHabilidad(id: string, cambios: Partial<Pick<Habilidad, 'nivelPercibido' | 'enRoadmap'>>): Promise<void> {
  const { error } = await supabase
    .from('habilidad')
    .update({
      ...(cambios.nivelPercibido === undefined ? {} : { nivel_percibido: cambios.nivelPercibido }),
      ...(cambios.enRoadmap === undefined ? {} : { en_roadmap: cambios.enRoadmap }),
    })
    .eq('id', id);
  if (error) throw error;
}

export async function borrarHabilidad(id: string): Promise<void> {
  const { error } = await supabase.from('habilidad').delete().eq('id', id);
  if (error) throw error;
}

export async function leerRelaciones(): Promise<readonly Relacion[]> {
  const { data, error } = await supabase.from('habilidad_relacion').select('id, origen_id, destino_id').order('creado_en');
  if (error) throw error;
  return data.map((fila) => ({ id: fila.id, origenId: fila.origen_id, destinoId: fila.destino_id }));
}

export async function crearRelacion(origenId: string, destinoId: string): Promise<void> {
  const { error } = await supabase.from('habilidad_relacion').insert({ origen_id: origenId, destino_id: destinoId });
  if (error) throw error;
}

export async function borrarRelacion(id: string): Promise<void> {
  const { error } = await supabase.from('habilidad_relacion').delete().eq('id', id);
  if (error) throw error;
}
