import type { Cuenta } from '../domain/cuenta';
import type { FallaDeCuenta } from '../domain/errores';

export type Resultado<T> =
  { readonly ok: true; readonly valor: T } | { readonly ok: false; readonly falla: FallaDeCuenta };

/** Quién crea y cierra sesiones. Lo implementa Supabase en `infrastructure/`. */
export type ServicioDeCuenta = {
  /** `null`: la persona cerró la ventana de Google. No es un error. */
  readonly entrarConGoogle: () => Promise<Resultado<Cuenta | null>>;
  readonly enviarCodigo: (correo: string) => Promise<Resultado<null>>;
  readonly confirmarCodigo: (correo: string, codigo: string) => Promise<Resultado<Cuenta>>;
  readonly cerrarSesion: () => Promise<void>;
  /** Avisa si el servidor dio por terminada la sesión. */
  readonly alTerminarSesion: (avisar: () => void) => void;
};

/** Lo que se recuerda en el teléfono para abrir sin internet. */
export type Recuerdo =
  { readonly tipo: 'sin_cuenta' } | { readonly tipo: 'con_cuenta'; readonly cuenta: Cuenta };

/** Los datos del teléfono. Los implementa `shared/datos`. */
export type DatosDeCuenta = {
  /** Abre los de una cuenta, o los que no tienen cuenta con `null`. */
  readonly usar: (cuentaId: string | null) => Promise<void>;
  readonly cerrar: () => Promise<void>;
};

export type AlmacenDeCuenta = {
  readonly leer: () => Promise<Recuerdo | null>;
  readonly guardar: (recuerdo: Recuerdo) => Promise<void>;
  readonly borrar: () => Promise<void>;
};
