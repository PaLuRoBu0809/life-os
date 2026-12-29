import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '../supabase/tipos';

const CONTRASENA = 'clave-de-prueba-123';

export type UsuarioDePrueba = {
  readonly cliente: SupabaseClient<Database>;
  readonly id: string;
};

export function crearClienteDePrueba(): SupabaseClient<Database> {
  const url = process.env.SUPABASE_URL;
  const llave = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !llave) throw new Error('Falta la conexión al Supabase local.');
  return createClient<Database>(url, llave, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

/** Registra una cuenta nueva con sesión propia. En local no se confirma el correo. */
export async function crearUsuarioDePrueba(
  metadatos: Record<string, string> = {},
): Promise<UsuarioDePrueba> {
  const cliente = crearClienteDePrueba();
  const { data, error } = await cliente.auth.signUp({
    email: `prueba-${crypto.randomUUID()}@lifeos.prueba`,
    password: CONTRASENA,
    options: { data: metadatos },
  });
  if (error) throw error;
  if (!data.user || !data.session) throw new Error('Supabase local no devolvió una sesión.');
  return { cliente, id: data.user.id };
}

/** Los dos usuarios de toda prueba de RLS: B nunca debe ver ni tocar lo de A. */
export async function crearDosUsuarios(): Promise<{
  readonly a: UsuarioDePrueba;
  readonly b: UsuarioDePrueba;
}> {
  const [a, b] = await Promise.all([crearUsuarioDePrueba(), crearUsuarioDePrueba()]);
  return { a, b };
}
