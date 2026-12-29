import type { AuthError, User } from '@supabase/supabase-js';

import type { ClienteSupabase } from '@/shared/supabase/cliente';

import type { Resultado, ServicioDeCuenta } from '../application/puertos';
import type { Cuenta } from '../domain/cuenta';
import type { FallaDeCuenta } from '../domain/errores';

/** Abre una página y devuelve la dirección con la que vuelve a la app, o `null` si se cerró. */
export type AbrirNavegador = (url: string, regreso: string) => Promise<string | null>;

type Opciones = {
  readonly cliente: ClienteSupabase | null;
  readonly abrirNavegador: AbrirNavegador;
  /** Dirección de la app a la que vuelve Google. */
  readonly regreso: string;
  readonly zonaHoraria: () => string | undefined;
};

const FALLA_POR_CODIGO: Readonly<Record<string, FallaDeCuenta>> = {
  otp_expired: 'codigo_invalido',
  email_address_invalid: 'correo_invalido',
  over_email_send_rate_limit: 'demasiados_intentos',
  over_request_rate_limit: 'demasiados_intentos',
};

const fallar = (falla: FallaDeCuenta) => ({ ok: false, falla }) as const;

function traducir(error: AuthError): Resultado<never> {
  if (error.name === 'AuthRetryableFetchError') return fallar('sin_internet');
  return fallar(FALLA_POR_CODIGO[error.code ?? ''] ?? 'desconocida');
}

export function crearServicioSupabase({
  cliente,
  abrirNavegador,
  regreso,
  zonaHoraria,
}: Opciones): ServicioDeCuenta {
  if (!cliente) {
    return {
      entrarConGoogle: async () => fallar('sin_nube'),
      enviarCodigo: async () => fallar('sin_nube'),
      confirmarCodigo: async () => fallar('sin_nube'),
      cerrarSesion: async () => undefined,
      alTerminarSesion: () => undefined,
    };
  }

  const leerCuenta = async (usuario: User): Promise<Cuenta> => {
    const { data } = await cliente.from('perfil').select('nombre').maybeSingle();
    return { id: usuario.id, nombre: data?.nombre ?? '', correo: usuario.email ?? null };
  };

  return {
    entrarConGoogle: async () => {
      const { data, error } = await cliente.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: regreso, skipBrowserRedirect: true },
      });
      if (error) return traducir(error);
      const vuelta = await abrirNavegador(data.url, regreso);
      if (!vuelta) return { ok: true, valor: null };
      const codigo = new URL(vuelta).searchParams.get('code');
      if (!codigo) return fallar('desconocida');
      const sesion = await cliente.auth.exchangeCodeForSession(codigo);
      if (sesion.error) return traducir(sesion.error);
      return { ok: true, valor: await leerCuenta(sesion.data.user) };
    },

    enviarCodigo: async (correo) => {
      const { error } = await cliente.auth.signInWithOtp({
        email: correo,
        options: { shouldCreateUser: true, data: { zona_horaria: zonaHoraria() } },
      });
      return error ? traducir(error) : { ok: true, valor: null };
    },

    confirmarCodigo: async (correo, codigo) => {
      const { data, error } = await cliente.auth.verifyOtp({
        email: correo,
        token: codigo,
        type: 'email',
      });
      if (error) return traducir(error);
      if (!data.user) return fallar('desconocida');
      return { ok: true, valor: await leerCuenta(data.user) };
    },

    // Solo este teléfono; y si no hay internet, la sesión local se borra igual.
    cerrarSesion: async () => {
      await cliente.auth.signOut({ scope: 'local' });
    },

    alTerminarSesion: (avisar) => {
      cliente.auth.onAuthStateChange((evento) => {
        if (evento === 'SIGNED_OUT') avisar();
      });
    },
  };
}
