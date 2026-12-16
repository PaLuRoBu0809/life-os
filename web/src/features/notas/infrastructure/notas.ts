import { supabase } from '@/shared/supabase/cliente.ts';
import { ENTIDADES_DE_NOTA, type Enlace, type EntidadDeNota, type Nota, type NotaPorGuardar } from '../domain/nota.ts';

const COLUMNAS = 'id, titulo, idea, cuerpo, resumen, explicalo_simple, etiquetas, entidad, entidad_id, actualizado_en' as const;

interface FilaNota {
  readonly id: string;
  readonly titulo: string | null;
  readonly idea: string | null;
  readonly cuerpo: string | null;
  readonly resumen: string | null;
  readonly explicalo_simple: string | null;
  readonly etiquetas: string[];
  readonly entidad: string | null;
  readonly entidad_id: string | null;
  readonly actualizado_en: string;
}

const ENTIDADES: readonly string[] = Object.values(ENTIDADES_DE_NOTA);
const esEntidad = (valor: string | null): valor is EntidadDeNota => valor !== null && ENTIDADES.includes(valor);

const aDominio = (fila: FilaNota): Nota => ({
  id: fila.id,
  titulo: fila.titulo ?? '',
  idea: fila.idea ?? '',
  cuerpo: fila.cuerpo ?? '',
  resumen: fila.resumen ?? '',
  explicaloSimple: fila.explicalo_simple ?? '',
  etiquetas: fila.etiquetas,
  entidad: esEntidad(fila.entidad) ? fila.entidad : null,
  entidadId: fila.entidad_id,
  actualizadoEn: fila.actualizado_en,
});

const vacioANulo = (texto: string): string | null => (texto.trim() === '' ? null : texto.trim());

export async function leerNotas(): Promise<readonly Nota[]> {
  const { data, error } = await supabase.from('nota').select(COLUMNAS).order('actualizado_en', { ascending: false });
  if (error) throw error;
  return data.map(aDominio);
}

/** Búsqueda global sin tildes (RPC `buscar_notas`, HU-74). RLS: solo las notas propias. */
export async function buscarNotas(consulta: string): Promise<readonly Nota[]> {
  const { data, error } = await supabase.rpc('buscar_notas', { consulta });
  if (error) throw error;
  return data.map(aDominio);
}

/** Crea (id null) o edita una nota. El enlace solo se pone al crear; editar lo conserva. */
export async function guardarNota(id: string | null, nota: NotaPorGuardar, enlace: Enlace | null): Promise<Nota> {
  const contenido = {
    titulo: vacioANulo(nota.titulo),
    idea: vacioANulo(nota.idea),
    cuerpo: vacioANulo(nota.cuerpo),
    resumen: vacioANulo(nota.resumen),
    explicalo_simple: vacioANulo(nota.explicaloSimple),
    etiquetas: [...nota.etiquetas],
  };
  const consulta =
    id === null
      ? supabase.from('nota').insert({ ...contenido, id: crypto.randomUUID(), entidad: enlace?.entidad ?? null, entidad_id: enlace?.entidadId ?? null })
      : supabase.from('nota').update(contenido).eq('id', id);
  const { data, error } = await consulta.select(COLUMNAS).single();
  if (error) throw error;
  return aDominio(data);
}

export async function borrarNota(id: string): Promise<void> {
  const { error } = await supabase.from('nota').delete().eq('id', id);
  if (error) throw error;
}
