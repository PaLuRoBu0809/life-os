import { Saludo, useUsuarioActual } from '@/features/cuenta';
import { HabitosDeHoy } from '@/features/habitos';

interface Props {
  readonly enlaceNuevoHabito: string;
}

// Versión de R1.3: saludo y hábitos del día. KPIs, alerta y vista Semana llegan en R1.10 (HU-06, HU-43).
export function PantallaHoy({ enlaceNuevoHabito }: Props) {
  const userId = useUsuarioActual();
  return (
    <section aria-labelledby="titulo-hoy" className="space-y-4">
      <Saludo />
      <h1 id="titulo-hoy" className="font-titulo text-[28px] font-bold text-tinta">
        Lo que toca hoy
      </h1>
      <HabitosDeHoy userId={userId} enlaceNuevoHabito={enlaceNuevoHabito} />
    </section>
  );
}
