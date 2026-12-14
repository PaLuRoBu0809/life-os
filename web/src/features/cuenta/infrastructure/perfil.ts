import { supabase } from '@/shared/supabase/cliente.ts';
import type { Database } from '@/shared/supabase/tipos.ts';
import type { Perfil } from '../domain/perfil.ts';

type FilaPerfil = Database['public']['Tables']['perfil']['Row'];

const COLUMNAS = 'user_id, nombre_visible, zona_horaria' as const;

const aDominio = (fila: Pick<FilaPerfil, 'user_id' | 'nombre_visible' | 'zona_horaria'>): Perfil => ({
  userId: fila.user_id,
  nombreVisible: fila.nombre_visible,
  zonaHoraria: fila.zona_horaria,
});

export async function leerPerfil(userId: string): Promise<Perfil> {
  const { data, error } = await supabase.from('perfil').select(COLUMNAS).eq('user_id', userId).single();
  if (error) throw error;
  return aDominio(data);
}

export interface CambiosDePerfil {
  readonly nombreVisible?: string;
  readonly zonaHoraria?: string;
}

export async function actualizarPerfil(userId: string, cambios: CambiosDePerfil): Promise<Perfil> {
  const { data, error } = await supabase
    .from('perfil')
    .update({
      ...(cambios.nombreVisible === undefined ? {} : { nombre_visible: cambios.nombreVisible }),
      ...(cambios.zonaHoraria === undefined ? {} : { zona_horaria: cambios.zonaHoraria }),
    })
    .eq('user_id', userId)
    .select(COLUMNAS)
    .single();
  if (error) throw error;
  return aDominio(data);
}

/** HU-03: avisa cuando el perfil cambia en otro dispositivo. Devuelve la función para dejar de escuchar. */
export function escucharCambiosDePerfil(userId: string, alCambiar: () => void): () => void {
  const canal = supabase
    .channel(`perfil:${userId}`)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'perfil', filter: `user_id=eq.${userId}` }, alCambiar)
    .subscribe();
  return () => {
    void supabase.removeChannel(canal);
  };
}
