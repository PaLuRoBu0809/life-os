import { supabase } from '@/shared/supabase/cliente.ts';
import type { Libro, NuevoLibro, SesionDeLibro } from '../domain/libro.ts';

const COLUMNAS_LIBRO =
  'id, titulo, autor, paginas_total, terminado_en, sesion_lectura(check_in_id, minutos, pagina_final, capitulo, resumen, idea_aplicable, citas, check_in(fecha))' as const;

interface FilaSesion {
  readonly check_in_id: string;
  readonly minutos: number;
  readonly pagina_final: number;
  readonly capitulo: string | null;
  readonly resumen: string | null;
  readonly idea_aplicable: string | null;
  readonly citas: string[];
  readonly check_in: { readonly fecha: string } | null;
}

interface FilaLibro {
  readonly id: string;
  readonly titulo: string;
  readonly autor: string | null;
  readonly paginas_total: number;
  readonly terminado_en: string | null;
  readonly sesion_lectura: readonly FilaSesion[];
}

const sesionADominio = (fila: FilaSesion): SesionDeLibro => ({
  checkInId: fila.check_in_id,
  fecha: fila.check_in?.fecha ?? '',
  minutos: fila.minutos,
  paginaFinal: fila.pagina_final,
  capitulo: fila.capitulo,
  ideaClave: fila.resumen,
  comoLoAplico: fila.idea_aplicable,
  citas: fila.citas,
});

const aDominio = (fila: FilaLibro): Libro => ({
  id: fila.id,
  titulo: fila.titulo,
  autor: fila.autor,
  paginasTotal: fila.paginas_total,
  terminadoEn: fila.terminado_en,
  sesiones: fila.sesion_lectura.map(sesionADominio).sort((a, b) => a.fecha.localeCompare(b.fecha)),
});

export async function leerLibros(): Promise<readonly Libro[]> {
  const { data, error } = await supabase.from('libro').select(COLUMNAS_LIBRO).order('creado_en', { ascending: false });
  if (error) throw error;
  return data.map(aDominio);
}

export async function crearLibro(nuevo: NuevoLibro): Promise<Libro> {
  const { data, error } = await supabase
    .from('libro')
    .insert({ id: crypto.randomUUID(), titulo: nuevo.titulo.trim(), autor: nuevo.autor?.trim() || null, paginas_total: nuevo.paginasTotal })
    .select(COLUMNAS_LIBRO)
    .single();
  if (error) throw error;
  return aDominio(data);
}

/** Marca o desmarca el libro como terminado (`fecha` null lo vuelve a "leyendo"). */
export async function marcarTerminado(libroId: string, fecha: string | null): Promise<Libro> {
  const { data, error } = await supabase.from('libro').update({ terminado_en: fecha }).eq('id', libroId).select(COLUMNAS_LIBRO).single();
  if (error) throw error;
  return aDominio(data);
}
