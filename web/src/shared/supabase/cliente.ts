import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './tipos.ts';

export type ClienteSupabase = SupabaseClient<Database>;

/** El navegador solo conoce la URL y la llave pública (CLAUDE.md §7). */
export function crearClienteSupabase(): ClienteSupabase {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const llavePublica = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !llavePublica) {
    throw new Error('Faltan VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY: copia .env.example a web/.env.local');
  }
  return createClient<Database>(url, llavePublica, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
}

export const supabase = crearClienteSupabase();
