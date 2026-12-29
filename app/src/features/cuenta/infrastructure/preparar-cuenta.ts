import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { datosDelTelefono } from '@/shared/datos/preparar-datos';
import { supabase } from '@/shared/supabase/cliente';

import { iniciarCuenta } from '../application/acciones';
import { almacenSeguro } from './almacen-seguro';
import { crearServicioSupabase } from './servicio-supabase';

/** Conecta la cuenta con Supabase y con el teléfono. Se llama una vez, al abrir la app. */
export const prepararCuenta = (): Promise<void> =>
  iniciarCuenta({
    almacen: almacenSeguro,
    datos: datosDelTelefono,
    servicio: crearServicioSupabase({
      cliente: supabase,
      regreso: Linking.createURL('/'),
      abrirNavegador: async (url, regreso) => {
        const vuelta = await WebBrowser.openAuthSessionAsync(url, regreso);
        return vuelta.type === 'success' ? vuelta.url : null;
      },
      zonaHoraria: () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    }),
  });
