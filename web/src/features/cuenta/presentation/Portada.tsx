import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Mail, MailCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ERRORES_DE_ENLACE, esquemaCorreo, leerErrorDeRetorno, type ErrorDeEnlace } from '../domain/perfil.ts';
import { zonaHorariaDelNavegador } from '../application/usePerfil.ts';
import { enviarEnlaceMagico, iniciarConGoogle } from '../infrastructure/autenticacion.ts';

const esquemaFormulario = z.object({ correo: esquemaCorreo });
type FormularioCorreo = z.infer<typeof esquemaFormulario>;

const MENSAJES_DE_RETORNO: Readonly<Record<ErrorDeEnlace, string | null>> = {
  [ERRORES_DE_ENLACE.VENCIDO]: 'El enlace venció; pide uno nuevo.',
  [ERRORES_DE_ENLACE.CANCELADO]: null, // Google cancelado: vuelve a la portada sin error (spec 001)
  [ERRORES_DE_ENLACE.OTRO]: 'No pudimos iniciar tu sesión. Inténtalo de nuevo.',
};

const ERROR_AL_ENVIAR = 'No pudimos enviar el enlace. Revisa tu conexión e inténtalo de nuevo.';
const ERROR_LIMITE = 'Ya pediste varios enlaces. Espera un minuto y vuelve a intentarlo.';
const ERROR_GOOGLE = 'No pudimos abrir Google. Revisa tu conexión e inténtalo de nuevo.';

const mensajeDeEnvio = (error: unknown): string =>
  error instanceof Error && 'code' in error && String(error.code).includes('rate_limit') ? ERROR_LIMITE : ERROR_AL_ENVIAR;

/** Lee el error que Supabase deja en la URL al volver y limpia la URL para que no reaparezca al recargar. */
function consumirErrorDeRetorno(): string | null {
  const error = leerErrorDeRetorno(window.location.hash, window.location.search);
  if (!error) return null;
  window.history.replaceState(null, '', window.location.pathname);
  return MENSAJES_DE_RETORNO[error];
}

/** HU-01 · criterio 1: portada sin ningún dato del usuario. */
export function Portada() {
  const [avisoDeRetorno] = useState(consumirErrorDeRetorno);
  const google = useMutation({ mutationFn: iniciarConGoogle });
  const enlace = useMutation({
    mutationFn: (correo: string) => enviarEnlaceMagico(correo, zonaHorariaDelNavegador()),
  });
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<FormularioCorreo>({ resolver: zodResolver(esquemaFormulario), defaultValues: { correo: '' } });

  const enviar = handleSubmit(({ correo }) => enlace.mutate(correo));
  const avisoVisible = enlace.isIdle ? avisoDeRetorno : null;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pt-[max(env(safe-area-inset-top),3rem)] pb-[max(env(safe-area-inset-bottom),2rem)]">
      <header className="flex flex-1 flex-col items-center justify-center text-center">
        <img src="/logo.svg" alt="" width={72} height={72} className="rounded-2xl" />
        <h1 className="mt-5 font-titulo text-[28px] font-bold text-tinta">Life OS</h1>
        <p className="mt-1 text-tinta-suave">Lo que toca hoy, medido según su tipo.</p>
      </header>

      <section aria-label="Iniciar sesión" className="space-y-4">
        {avisoVisible && (
          <p role="alert" className="rounded-xl bg-alerta-fondo px-4 py-3 text-[15px] text-tinta">
            {avisoVisible}
          </p>
        )}

        <button
          type="button"
          onClick={() => google.mutate()}
          disabled={google.isPending}
          className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-borde bg-superficie font-medium text-tinta disabled:opacity-60"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8Z" />
            <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
            <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1Z" />
            <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z" />
          </svg>
          Continuar con Google
        </button>
        {google.isError && (
          <p role="alert" className="text-[13px] text-accion">
            {ERROR_GOOGLE}
          </p>
        )}

        <div className="flex items-center gap-3 text-[13px] text-tinta-suave" aria-hidden="true">
          <span className="h-px flex-1 bg-borde" />o<span className="h-px flex-1 bg-borde" />
        </div>

        {enlace.isSuccess ? (
          <output className="flex items-start gap-3 rounded-xl bg-menta px-4 py-3 text-[15px] text-tinta">
            <MailCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-bien" />
            <span>
              Te enviamos un enlace a <strong>{getValues('correo')}</strong>. Ábrelo en este dispositivo para entrar.
            </span>
          </output>
        ) : (
          <form onSubmit={enviar} noValidate className="space-y-3">
            <label htmlFor="correo" className="block text-[13px] font-medium text-tinta-suave">
              Tu correo
            </label>
            <input
              id="correo"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="nombre@correo.com"
              aria-invalid={errors.correo ? true : undefined}
              aria-describedby={errors.correo ? 'correo-error' : undefined}
              className="min-h-12 w-full rounded-xl border border-borde bg-superficie px-4 text-tinta placeholder:text-tinta-suave/70"
              {...register('correo')}
            />
            {errors.correo && (
              <p id="correo-error" className="text-[13px] text-accion">
                {errors.correo.message}
              </p>
            )}
            {enlace.isError && (
              <p role="alert" className="text-[13px] text-accion">
                {mensajeDeEnvio(enlace.error)}
              </p>
            )}
            <button
              type="submit"
              disabled={enlace.isPending}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accion font-semibold text-white disabled:opacity-60"
            >
              <Mail aria-hidden="true" className="size-5" />
              {enlace.isPending ? 'Enviando…' : 'Recibir enlace por correo'}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
