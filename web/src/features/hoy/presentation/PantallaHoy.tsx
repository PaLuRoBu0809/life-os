import { useState } from 'react';
import { MarcarHecho, fechaLocal, useCheckInsDeFecha } from '@/features/check-in';
import { Saludo, useUsuarioActual } from '@/features/cuenta';
import { HabitosDeHoy, fraseDelPlan } from '@/features/habitos';

interface Props {
  readonly enlaceNuevoHabito: string;
  readonly enlaceDelHabito: (habitoId: string) => string;
}

// Versión de R1.4: hábitos del día con check-in de un toque. KPIs, alerta y vista Semana llegan en R1.10 (HU-06, HU-43).
export function PantallaHoy({ enlaceNuevoHabito, enlaceDelHabito }: Props) {
  const userId = useUsuarioActual();
  const [hoy] = useState(() => new Date());
  const fecha = fechaLocal(hoy);
  const checkIns = useCheckInsDeFecha(userId, fecha);
  const checkInPorHabito = new Map((checkIns.data ?? []).map((checkIn) => [checkIn.habitoId, checkIn] as const));

  return (
    <section aria-labelledby="titulo-hoy" className="space-y-4">
      <Saludo />
      <h1 id="titulo-hoy" className="font-titulo text-[28px] font-bold text-tinta">
        Lo que toca hoy
      </h1>
      <HabitosDeHoy
        userId={userId}
        hoy={hoy}
        enlaceNuevoHabito={enlaceNuevoHabito}
        enlaceDelHabito={(habito) => enlaceDelHabito(habito.id)}
        accionDelHabito={(habito) =>
          checkIns.isPending ? null : (
            <MarcarHecho
              userId={userId}
              habitoId={habito.id}
              frase={fraseDelPlan(habito)}
              fecha={fecha}
              checkIn={checkInPorHabito.get(habito.id) ?? null}
            />
          )
        }
      />
    </section>
  );
}
