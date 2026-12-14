// Ayudante de las pruebas de integración contra Supabase local (`npm run db:start`).
// Plantilla de RLS para cada tabla nueva: crea dos usuarios reales (A y B) con sesión propia.
import { createClient } from '@supabase/supabase-js';
import type { ClienteSupabase } from '@/shared/supabase/cliente.ts';
import type { Database } from '@/shared/supabase/tipos.ts';

const CONTRASENA_DE_PRUEBA = 'clave-de-prueba-123';

const leerEntorno = (): { readonly url: string; readonly llave: string } => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const llave = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !llave) throw new Error('Pruebas de integración: falta web/.env.local (corre `npm run db:start`).');
  return { url, llave };
};

export function crearClienteDePrueba(): ClienteSupabase {
  const { url, llave } = leerEntorno();
  return createClient<Database>(url, llave, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export interface UsuarioDePrueba {
  readonly cliente: ClienteSupabase;
  readonly userId: string;
  readonly correo: string;
  readonly contrasena: string;
}

/** Registra un usuario nuevo (en local no se confirma el correo) y devuelve su cliente con sesión. */
export async function crearUsuarioDePrueba(metadatos: Record<string, string> = {}): Promise<UsuarioDePrueba> {
  const cliente = crearClienteDePrueba();
  const correo = `prueba-${crypto.randomUUID()}@lifeos.prueba`;
  const { data, error } = await cliente.auth.signUp({
    email: correo,
    password: CONTRASENA_DE_PRUEBA,
    options: { data: metadatos },
  });
  if (error) throw error;
  if (!data.user || !data.session) throw new Error('Supabase local no devolvió sesión: ¿enable_confirmations está en false?');
  return { cliente, userId: data.user.id, correo, contrasena: CONTRASENA_DE_PRUEBA };
}

/** Otro dispositivo del mismo usuario (otra sesión independiente). */
export async function iniciarSesionEnOtroDispositivo(usuario: UsuarioDePrueba): Promise<ClienteSupabase> {
  const cliente = crearClienteDePrueba();
  const { error } = await cliente.auth.signInWithPassword({ email: usuario.correo, password: usuario.contrasena });
  if (error) throw error;
  return cliente;
}

export async function crearUsuariosDePrueba(): Promise<{ readonly a: UsuarioDePrueba; readonly b: UsuarioDePrueba }> {
  const [a, b] = await Promise.all([crearUsuarioDePrueba(), crearUsuarioDePrueba()]);
  return { a, b };
}
