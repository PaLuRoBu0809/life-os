import './cripto';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { AppState } from 'react-native';

import type { Database } from './tipos';

export type ClienteSupabase = SupabaseClient<Database>;

// Los dos valores son públicos: lo que protege los datos es RLS (ADR 0003).
const URL_SUPABASE = process.env.EXPO_PUBLIC_SUPABASE_URL;
const LLAVE_PUBLICA = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const almacenamiento = {
  getItem: (clave: string) => SecureStore.getItemAsync(clave),
  setItem: (clave: string, valor: string) => SecureStore.setItemAsync(clave, valor),
  removeItem: (clave: string) => SecureStore.deleteItemAsync(clave),
};

function crear(): ClienteSupabase | null {
  if (!URL_SUPABASE || !LLAVE_PUBLICA) return null;
  const cliente = createClient<Database>(URL_SUPABASE, LLAVE_PUBLICA, {
    auth: {
      storage: almacenamiento,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  });
  // En segundo plano no se renueva la sesión: gasta batería y Android lo corta.
  AppState.addEventListener('change', (estado) => {
    if (estado === 'active') void cliente.auth.startAutoRefresh();
    else void cliente.auth.stopAutoRefresh();
  });
  return cliente;
}

/** `null` si la app se compiló sin los datos de la nube: funciona igual, solo en el teléfono. */
export const supabase = crear();
