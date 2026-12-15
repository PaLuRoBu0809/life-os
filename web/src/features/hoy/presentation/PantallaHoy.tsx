import { Saludo } from '@/features/cuenta';

// Marcador de R0: la pantalla Hoy real (KPIs, alerta, agenda) llega en R1.10 (HU-06).
export function PantallaHoy() {
  return (
    <section aria-labelledby="titulo-hoy" className="space-y-2">
      <Saludo />
      <h1 id="titulo-hoy" className="font-titulo text-[28px] font-bold text-tinta">
        Lo que toca hoy
      </h1>
      <p className="text-tinta-suave">Aquí verás tus hábitos y tu avance del día.</p>
    </section>
  );
}
