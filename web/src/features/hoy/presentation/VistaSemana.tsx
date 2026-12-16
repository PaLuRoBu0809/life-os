import { InsigniaDeArea, type Area } from '@/features/areas';
import { cn } from '@/shared/ui/cn.ts';
import type { Celda, FilaDelMapa, KpisDeLaSemana } from '../domain/semana.ts';

const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;

const CLASE_DE_CELDA: Readonly<Record<Celda, string>> = {
  HECHO: 'bg-verde dark:bg-bien',
  PARCIAL: 'bg-verde/45 dark:bg-bien/45',
  FALLO: 'bg-accion/75',
  NO_TOCA: 'bg-borde',
  PENDIENTE: 'bg-borde/50',
};

const NOMBRE_DE_CELDA: Readonly<Record<Celda, string>> = {
  HECHO: 'cumplido',
  PARCIAL: 'en parte',
  FALLO: 'no cumplido',
  NO_TOCA: 'no tocaba',
  PENDIENTE: 'aún no llega',
};

interface Props {
  readonly mapa: readonly FilaDelMapa[];
  readonly areas: readonly Area[];
  readonly semana: KpisDeLaSemana;
}

/** Vista Semana: KPIs semanales y mapa de calor áreas × 7 días (HU-43, P-14). */
export function VistaSemana({ mapa, areas, semana }: Props) {
  const areaPorId = new Map(areas.map((area) => [area.id, area] as const));
  return (
    <div className="space-y-4">
      <ul aria-label="KPIs de la semana" className="grid grid-cols-2 gap-2">
        <li className="rounded-2xl border border-borde bg-superficie p-3">
          <p className="text-[13px] text-tinta-suave">Semana cumplida</p>
          <p className="font-titulo text-[24px] font-bold text-tinta">{semana.porcentajeCumplido === null ? '—' : `${semana.porcentajeCumplido} %`}</p>
        </li>
        <li className="rounded-2xl border border-borde bg-superficie p-3">
          <p className="text-[13px] text-tinta-suave">Sesiones contra meta</p>
          <p className="font-titulo text-[24px] font-bold text-tinta">
            {semana.sesiones} <span className="text-[15px] text-tinta-suave">/ {semana.metaDeSesiones}</span>
          </p>
        </li>
      </ul>

      {mapa.length === 0 ? (
        <p className="text-tinta-suave">Crea un área y un hábito para ver tu semana.</p>
      ) : (
        <table className="w-full border-separate border-spacing-1">
          <caption className="sr-only">Áreas por día de la semana</caption>
          <thead>
            <tr>
              <th scope="col" className="sr-only">
                Área
              </th>
              {DIAS.map((dia) => (
                <th key={dia} scope="col" className="text-center text-[12px] font-medium text-tinta-suave">
                  {dia}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mapa.map((fila) => {
              const area = areaPorId.get(fila.areaId);
              return (
                <tr key={fila.areaId}>
                  <th scope="row" className="w-10 text-left">
                    {area ? <InsigniaDeArea icono={area.icono} color={area.color} tamano="pequeno" /> : null}
                    <span className="sr-only">{area?.nombre ?? 'Área'}</span>
                  </th>
                  {fila.celdas.map((celda, indice) => (
                    <td key={DIAS[indice]} className={cn('h-9 rounded-md', CLASE_DE_CELDA[celda])}>
                      <span className="sr-only">
                        {DIAS[indice]}: {NOMBRE_DE_CELDA[celda]}
                      </span>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
