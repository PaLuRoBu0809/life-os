import { supabase } from '../supabase/cliente';
import { abrirNativa } from './abrir-nativa';
import { crearConexion } from './conectar';
import { crearSesionDeDatos } from './sesion-de-datos';

/** Los datos del teléfono, conectados con la nube si la app se compiló con ella. */
export const datosDelTelefono = crearSesionDeDatos({
  abrir: abrirNativa,
  conectar: supabase
    ? crearConexion({ cliente: supabase, direccion: process.env.EXPO_PUBLIC_POWERSYNC_URL })
    : () => undefined,
});
