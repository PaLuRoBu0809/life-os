import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { cn } from '@/shared/ui/cn.ts';
import { AREA_POR_DEFECTO, COLORES_DE_AREA, ICONOS_DE_AREA, esquemaNuevaArea, type Area, type NuevaArea } from '../domain/area.ts';
import { useCrearArea } from '../application/useAreas.ts';
import { COLOR, ICONO } from './estilosDeArea.ts';

interface Props {
  readonly userId: string;
  readonly alCrear?: (area: Area) => void;
}

/** Nombre, ícono y color (HU-14). Se usa en Áreas y en el paso 2 del asistente. */
export function FormularioArea({ userId, alCrear }: Props) {
  const crear = useCrearArea(userId);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NuevaArea>({ resolver: zodResolver(esquemaNuevaArea), defaultValues: AREA_POR_DEFECTO });

  const enviar = handleSubmit((nueva) =>
    crear.mutate(nueva, {
      onSuccess: (area) => {
        reset(AREA_POR_DEFECTO);
        alCrear?.(area);
      },
    }),
  );

  return (
    <form onSubmit={enviar} noValidate aria-label="Nueva área" className="space-y-4 rounded-2xl border border-borde bg-superficie p-4">
      <div className="space-y-1">
        <label htmlFor="nombre-area" className="block text-[13px] font-medium text-tinta-suave">
          Nombre del área
        </label>
        <input
          id="nombre-area"
          placeholder="Salud, Negocio, Mente…"
          aria-invalid={errors.nombre ? true : undefined}
          aria-describedby={errors.nombre ? 'nombre-area-error' : undefined}
          className="min-h-12 w-full rounded-xl border border-borde bg-fondo px-4 text-tinta"
          {...register('nombre')}
        />
        {errors.nombre && (
          <p id="nombre-area-error" className="text-[13px] text-accion">
            {errors.nombre.message}
          </p>
        )}
      </div>

      <Controller
        control={control}
        name="icono"
        render={({ field }) => (
          <fieldset className="space-y-2">
            <legend className="text-[13px] font-medium text-tinta-suave">Ícono</legend>
            <div className="flex flex-wrap gap-2">
              {ICONOS_DE_AREA.map((icono) => {
                const { Icono, nombre } = ICONO[icono];
                const elegido = field.value === icono;
                return (
                  <button
                    key={icono}
                    type="button"
                    aria-label={nombre}
                    aria-pressed={elegido}
                    onClick={() => field.onChange(icono)}
                    className={cn(
                      'flex size-11 items-center justify-center rounded-xl border',
                      elegido ? 'border-verde bg-menta text-verde dark:text-bien' : 'border-borde text-tinta-suave',
                    )}
                  >
                    <Icono aria-hidden="true" className="size-5" />
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}
      />

      <Controller
        control={control}
        name="color"
        render={({ field }) => (
          <fieldset className="space-y-2">
            <legend className="text-[13px] font-medium text-tinta-suave">Color</legend>
            <div className="flex flex-wrap gap-2">
              {COLORES_DE_AREA.map((color) => {
                const elegido = field.value === color;
                return (
                  <button
                    key={color}
                    type="button"
                    aria-label={COLOR[color].nombre}
                    aria-pressed={elegido}
                    onClick={() => field.onChange(color)}
                    className={cn(
                      'flex size-11 items-center justify-center rounded-full text-white',
                      elegido && 'ring-2 ring-tinta ring-offset-2 ring-offset-superficie',
                    )}
                    style={{ backgroundColor: COLOR[color].hex }}
                  >
                    {elegido && <Check aria-hidden="true" className="size-5" />}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}
      />

      {crear.isError && (
        <p role="alert" className="text-[13px] text-accion">
          No pudimos guardar el área. Inténtalo de nuevo.
        </p>
      )}
      <button
        type="submit"
        disabled={crear.isPending}
        className="min-h-11 rounded-xl bg-verde px-5 font-semibold text-white disabled:opacity-50"
      >
        {crear.isPending ? 'Guardando…' : 'Crear área'}
      </button>
    </form>
  );
}
