import { AlertTriangle, Info } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { MarcarHecho, useCheckInsDeFecha } from '@/features/check-in';
import { Saludo, useUsuarioActual } from '@/features/cuenta';
import { HabitosDeHoy, fraseDelPlan } from '@/features/habitos';
import { MENSAJE_DOS_FALLOS } from '@/features/progreso';
import { fechaLocal } from '@/shared/fechas.ts';
import { cn } from '@/shared/ui/cn.ts';
import { useHoy } from '../application/useHoy.ts';
import { FranjaKpis } from './FranjaKpis.tsx';
import { VistaSemana } from './VistaSemana.tsx';

interface Props {
  readonly enlaceNuevoHabito: string;
  readonly enlaceDelHabito: (habitoId: string) => string;
  /** Contenido extra arriba de la agenda (p. ej. prioridades de la semana, repasos de hoy). */
  readonly encabezado?: ReactNode;
  /** Para las pruebas; por defecto, ahora. */
  readonly ahora?: Date;
}

const VISTAS = { DIA: 'DIA', SEMANA: 'SEMANA' } as const;
type Vista = (typeof VISTAS)[keyof typeof VISTAS];

/** Pantalla Hoy, versión R1a (HU-06, HU-43; P-11 a P-14): KPIs, una alerta, agenda y vista Semana. */
export function PantallaHoy({ enlaceNuevoHabito, enlaceDelHabito, encabezado, ahora }: Props) {
  const userId = useUsuarioActual();
  const [momento] = useState(() => ahora ?? new Date());
  const fecha = fechaLocal(momento);
  const [vista, setVista] = useState<Vista>(VISTAS.DIA);
  const checkIns = useCheckInsDeFecha(userId, fecha);
  const { resumen, areas, error } = useHoy(userId, fecha);
  const checkInPorHabito = new Map((checkIns.data ?? []).map((checkIn) => [checkIn.habitoId, checkIn] as const));

  return (
    <section aria-labelledby="titulo-hoy" className="space-y-4">
      <Saludo />
      <div className="flex items-center justify-between gap-2">
        <h1 id="titulo-hoy" className="font-titulo text-[28px] font-bold text-tinta">
          {vista === VISTAS.DIA ? 'Lo que toca hoy' : 'Tu semana'}
        </h1>
        <fieldset className="flex rounded-xl border border-borde bg-superficie p-1">
          <legend className="sr-only">Vista</legend>
          {([
            [VISTAS.DIA, 'Día'],
            [VISTAS.SEMANA, 'Semana'],
          ] as const).map(([valor, nombre]) => (
            <button
              key={valor}
              type="button"
              aria-pressed={vista === valor}
              onClick={() => setVista(valor)}
              className={cn('min-h-9 rounded-lg px-3 text-[14px] font-medium', vista === valor ? 'bg-verde text-white' : 'text-tinta-suave')}
            >
              {nombre}
            </button>
          ))}
        </fieldset>
      </div>

      {error && (
        <p role="alert" className="text-accion">
          No pudimos actualizar tus números. Revisa tu conexión.
        </p>
      )}

      {vista === VISTAS.SEMANA && resumen && <VistaSemana mapa={resumen.mapa} areas={areas} semana={resumen.semana} />}

      {vista === VISTAS.DIA && (
        <>
          {resumen && <FranjaKpis kpis={resumen.kpis} />}
          {resumen?.alerta && (
            <p aria-label="Alerta del día" className="flex items-start gap-2 rounded-2xl bg-alerta-fondo p-3 text-[14px] text-tinta">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accion" />
              {resumen.alerta.mensaje}
            </p>
          )}
          {encabezado}
          <HabitosDeHoy
            userId={userId}
            hoy={momento}
            enlaceNuevoHabito={enlaceNuevoHabito}
            enlaceDelHabito={(habito) => enlaceDelHabito(habito.id)}
            detalleDelHabito={(habito) => {
              const constancia = resumen?.constancias.get(habito.id);
              if (!constancia || constancia.porcentaje === null) return null;
              return (
                <span className={cn('flex items-center gap-1 text-[13px]', constancia.dosFallosSeguidos ? 'font-medium text-accion' : 'text-tinta-suave')}>
                  {constancia.dosFallosSeguidos && <AlertTriangle aria-hidden="true" className="size-3.5" />}
                  {constancia.dosFallosSeguidos ? MENSAJE_DOS_FALLOS : `Constancia ${constancia.porcentaje} %`}
                </span>
              );
            }}
            accionDelHabito={(habito) =>
              checkIns.isPending ? null : (
                <MarcarHecho userId={userId} habitoId={habito.id} frase={fraseDelPlan(habito)} fecha={fecha} checkIn={checkInPorHabito.get(habito.id) ?? null} />
              )
            }
          />
        </>
      )}
    </section>
  );
}
