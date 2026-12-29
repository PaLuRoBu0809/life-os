import { LogLevels } from '@powersync/common';
import type { SupabaseClient } from '@supabase/supabase-js';

import type { Base } from './base';
import { crearSubida } from './subir';

type Opciones = {
  readonly cliente: SupabaseClient;
  /** Dirección del servicio de PowerSync. Sin ella los cambios se suben, pero no bajan los de otro teléfono. */
  readonly direccion: string | undefined;
};

export const crearConexion =
  ({ cliente, direccion }: Opciones) =>
  (base: Base, dueno: string): void => {
    const leerToken = async (): Promise<string> => {
      const { data } = await cliente.auth.getSession();
      if (data.session?.user.id !== dueno) throw new Error('La sesión no es de esta cuenta.');
      return data.session.access_token;
    };
    const subir = crearSubida(cliente, dueno);
    const upload = async (opciones: { readonly database: Base }): Promise<void> => {
      await leerToken(); // Sin sesión Postgres rechazaría el cambio: mejor esperar.
      await subir(opciones);
    };
    const descarga = direccion && {
      powerSyncEndpoint: direccion,
      authenticator: { resolveCredentials: leerToken },
    };
    // Se conecta en segundo plano y reintenta solo: la app no espera a la red.
    base.connect({ ...descarga, upload }).catch((error: unknown) =>
      base.logger.log({
        level: LogLevels.warn,
        message: 'No se pudo empezar a sincronizar',
        error,
      }),
    );
  };
