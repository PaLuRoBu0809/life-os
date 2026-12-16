import { zodResolver } from '@hookform/resolvers/zod';
import { LogOut } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { TarjetaRecordatorios } from '@/features/recordatorios';
import { esquemaNombreVisible } from '../domain/perfil.ts';
import { useCerrarSesion } from '../application/useCerrarSesion.ts';
import { useGuardarNombre, usePerfil, useSincronizarPerfil } from '../application/usePerfil.ts';
import { useUsuarioActual } from './useUsuarioActual.ts';

const esquemaFormulario = z.object({ nombreVisible: esquemaNombreVisible });
type FormularioNombre = z.infer<typeof esquemaFormulario>;

/** ¿Cómo te llamamos? Editar el nombre y cerrar sesión (HU-01, HU-03). */
export function PantallaCuenta() {
  const userId = useUsuarioActual();
  const perfil = usePerfil(userId);
  useSincronizarPerfil(userId);
  const guardar = useGuardarNombre(userId);
  const cerrarSesion = useCerrarSesion();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<FormularioNombre>({ resolver: zodResolver(esquemaFormulario), defaultValues: { nombreVisible: '' } });

  const nombreActual = perfil.data?.nombreVisible;
  useEffect(() => {
    if (nombreActual !== undefined) reset({ nombreVisible: nombreActual });
  }, [nombreActual, reset]);

  const enviar = handleSubmit(({ nombreVisible }) => guardar.mutate(nombreVisible));

  return (
    <section aria-labelledby="titulo-cuenta" className="space-y-8">
      <h1 id="titulo-cuenta" className="font-titulo text-[28px] font-bold text-tinta">
        Tu cuenta
      </h1>

      <form onSubmit={enviar} noValidate className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
        <label htmlFor="nombre-visible" className="block text-[13px] font-medium text-tinta-suave">
          ¿Cómo te llamamos?
        </label>
        <input
          id="nombre-visible"
          autoComplete="name"
          aria-invalid={errors.nombreVisible ? true : undefined}
          aria-describedby={errors.nombreVisible ? 'nombre-error' : undefined}
          className="min-h-12 w-full rounded-xl border border-borde bg-fondo px-4 text-tinta"
          {...register('nombreVisible')}
        />
        {errors.nombreVisible && (
          <p id="nombre-error" className="text-[13px] text-accion">
            {errors.nombreVisible.message}
          </p>
        )}
        {guardar.isError && (
          <p role="alert" className="text-[13px] text-accion">
            No pudimos guardar tu nombre. Inténtalo de nuevo.
          </p>
        )}
        {guardar.isSuccess && !isDirty && (
          <output className="block text-[13px] text-bien">
            Guardado
          </output>
        )}
        <button
          type="submit"
          disabled={!isDirty || guardar.isPending}
          className="min-h-11 rounded-xl bg-verde px-5 font-semibold text-white disabled:opacity-50"
        >
          {guardar.isPending ? 'Guardando…' : 'Guardar'}
        </button>
      </form>

      <TarjetaRecordatorios userId={userId} />

      <button
        type="button"
        onClick={() => cerrarSesion.mutate()}
        disabled={cerrarSesion.isPending}
        className="flex min-h-11 items-center gap-2 rounded-xl border border-borde px-5 font-medium text-tinta disabled:opacity-60"
      >
        <LogOut aria-hidden="true" className="size-5" />
        Cerrar sesión
      </button>
    </section>
  );
}
