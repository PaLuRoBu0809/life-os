import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/shared/supabase/cliente.ts';

export type Sesion = Session;

const urlDeRetorno = (): string => window.location.origin;

export async function iniciarConGoogle(): Promise<void> {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: urlDeRetorno() },
  });
  if (error) throw error;
}

/** La zona y el nombre viajan en los metadatos: el trigger `crear_perfil_al_registrarse` los usa. */
export async function enviarEnlaceMagico(correo: string, zonaHoraria: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    email: correo,
    options: { emailRedirectTo: urlDeRetorno(), data: { zona_horaria: zonaHoraria } },
  });
  if (error) throw error;
}

export async function cerrarSesionEnSupabase(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function leerSesionGuardada(): Promise<Sesion | null> {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export function escucharCambiosDeSesion(alCambiar: (sesion: Sesion | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_evento, sesion) => alCambiar(sesion));
  return () => data.subscription.unsubscribe();
}
