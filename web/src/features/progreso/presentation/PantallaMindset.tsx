import { ArrowLeft } from 'lucide-react';
import { MINIMO_DE_PARES } from '@/features/tipos';
import { useMindset } from '../application/useMindset.ts';
import { describirRelacion } from '../domain/mindset.ts';

interface Props {
  readonly userId: string;
  readonly hoy: string;
  readonly alVolver: () => void;
}

const numero = (valor: number): string => valor.toLocaleString('es-CO', { maximumFractionDigits: 2 });

function Promedio({ nombre, valor, unidad }: { readonly nombre: string; readonly valor: number | null; readonly unidad: string }) {
  return (
    <div className="rounded-2xl border border-borde bg-superficie p-3 text-center">
      <dt className="text-[13px] text-tinta-suave">{nombre}</dt>
      <dd className="text-[20px] font-bold text-tinta">{valor === null ? '—' : numero(valor)}</dd>
      <dd className="text-[12px] text-tinta-suave">{unidad}</dd>
    </div>
  );
}

/** Vista de mindset (HU-70): promedios de 7 días, relación energía–rendimiento y lecciones. */
export function PantallaMindset({ userId, hoy, alVolver }: Props) {
  const { resumen, hayHabito, cargando, error } = useMindset(userId, hoy);
  const lecciones = resumen?.registros.filter((registro) => registro.datos.leccion).slice(-5).reverse() ?? [];

  return (
    <section aria-labelledby="titulo-mindset" className="space-y-5">
      <header className="space-y-2">
        <button type="button" onClick={alVolver} className="-ml-2 flex min-h-11 items-center gap-1 px-2 text-tinta-suave">
          <ArrowLeft aria-hidden="true" className="size-5" />
          Progreso
        </button>
        <h1 id="titulo-mindset" className="font-titulo text-[28px] font-bold text-tinta">
          Mindset
        </h1>
      </header>
      {cargando && <p className="text-tinta-suave">Cargando…</p>}
      {error && (
        <p role="alert" className="text-accion">
          No pudimos cargar tu mindset. Revisa tu conexión.
        </p>
      )}
      {!cargando && !hayHabito && <p className="text-tinta-suave">Crea un hábito de tipo Bienestar para registrar cómo te sientes en menos de un minuto.</p>}
      {resumen && hayHabito && (
        <>
          <section aria-labelledby="titulo-promedios" className="space-y-2">
            <h2 id="titulo-promedios" className="font-semibold text-tinta">
              Últimos 7 días
            </h2>
            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Promedio nombre="Ánimo" valor={resumen.promedios.animo} unidad="de 5" />
              <Promedio nombre="Energía" valor={resumen.promedios.energia} unidad="de 5" />
              <Promedio nombre="Enfoque" valor={resumen.promedios.enfoque} unidad="de 5" />
              <Promedio nombre="Sueño" valor={resumen.promedios.horasDeSueno} unidad="horas" />
            </dl>
          </section>
          <section aria-labelledby="titulo-relacion" className="space-y-2 rounded-2xl border border-borde bg-superficie p-4">
            <h2 id="titulo-relacion" className="font-semibold text-tinta">
              Energía y lo que cumples
            </h2>
            <p className="text-tinta">
              {resumen.relacion === null ? `Aún no hay datos suficientes: hacen falta ${MINIMO_DE_PARES} días con energía registrada.` : describirRelacion(resumen.relacion)}
            </p>
            <p className="text-[13px] text-tinta-suave">Cumplir = % de tus otros hábitos que tocaban ese día. Una relación no dice qué causa qué.</p>
          </section>
          {lecciones.length > 0 && (
            <section aria-labelledby="titulo-lecciones" className="space-y-2">
              <h2 id="titulo-lecciones" className="font-semibold text-tinta">
                Lecciones recientes
              </h2>
              <ul className="space-y-2">
                {lecciones.map((registro) => (
                  <li key={registro.fecha} className="rounded-2xl border border-borde bg-superficie p-4">
                    <p className="text-[13px] text-tinta-suave">
                      {registro.fecha}
                      {registro.datos.palabra ? ` · ${registro.datos.palabra}` : ''}
                    </p>
                    <p className="text-tinta">{registro.datos.leccion}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </section>
  );
}
