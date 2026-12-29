import Bell from 'lucide-react-native/icons/bell';
import { View } from 'react-native';

import { cuantosSuenan, useReglasDeAvisos } from '@/features/avisos';
import { recordatoriosDe } from '@/features/hoy';
import { NOMBRE_AREA } from '@/shared/areas/areas';
import { tituloDe, type BloqueDelDia } from '@/shared/bloques/proveedor';
import { formatearFechaLarga } from '@/shared/fechas/fecha-corta';
import { formatearMinuto } from '@/shared/fechas/hora';
import { COLOR, COLOR_AREA, formatearDuracion, Marco, Tarjeta, Texto } from '@/shared/ui';

import { minutosPorArea } from '../domain/plan';

type Props = {
  readonly fecha: string;
  readonly ahora: number;
  readonly bloques: readonly BloqueDelDia[];
  readonly foco: BloqueDelDia | undefined;
  readonly alVolver: () => void;
  readonly alComenzar: () => void;
};

/** HU-HOY-06. Mockup: Hoy › HdComenzar. */
export function ResumenDelPlan({ fecha, ahora, bloques, foco, alVolver, alComenzar }: Props) {
  const reglas = useReglasDeAvisos();
  const suenan = cuantosSuenan(recordatoriosDe(bloques, reglas.anticipacion), reglas, ahora);
  const nombreDelDia = formatearFechaLarga(fecha).split(' ')[0]?.toLowerCase();
  return (
    <Marco
      antetitulo="Organiza tu día · listo"
      titulo={`Así queda tu ${nombreDelDia}`}
      descripcion={bloques.length === 1 ? '1 bloque' : `${bloques.length} bloques`}
      otra={{ texto: 'Atrás', alTocar: alVolver }}
      seguir={{ texto: 'Comenzar mi día', alTocar: alComenzar }}
    >
      {foco ? (
        <View className="gap-1 rounded-tarjeta bg-tinta p-4">
          <Texto variante="etiqueta" className="text-borde">
            FOCO
          </Texto>
          <Texto variante="cifra" className="text-superficie">
            {tituloDe(foco)}
          </Texto>
          <Texto variante="secundario" className="text-borde">
            {formatearMinuto(foco.inicio)} a {formatearMinuto(foco.fin)} · {NOMBRE_AREA[foco.area]}
          </Texto>
        </View>
      ) : null}
      <View className="flex-row flex-wrap gap-3">
        {minutosPorArea(bloques).map(({ area, minutos }) => (
          <Tarjeta key={area} className="min-w-[45%] flex-1 gap-1">
            <View className="flex-row items-center gap-2">
              <View
                className="h-2 w-2 rounded-pastilla"
                style={{ backgroundColor: COLOR_AREA[area].color }}
              />
              <Texto variante="secundario">{NOMBRE_AREA[area]}</Texto>
            </View>
            <Texto variante="cifra">{formatearDuracion(minutos)}</Texto>
          </Tarjeta>
        ))}
      </View>
      <Tarjeta className="flex-row items-center gap-3">
        <Bell size={20} color={COLOR.tinta} strokeWidth={2.2} />
        <View className="flex-1">
          <Texto peso="negrita">
            {suenan === 1 ? '1 recordatorio' : `${suenan} recordatorios`}
          </Texto>
          <Texto variante="secundario">
            {reglas.anticipacion} min antes de cada bloque · silencio de{' '}
            {formatearMinuto(reglas.silencioDesde)} a {formatearMinuto(reglas.silencioHasta)}
          </Texto>
        </View>
      </Tarjeta>
    </Marco>
  );
}
