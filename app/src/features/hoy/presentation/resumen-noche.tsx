import Check from 'lucide-react-native/icons/check';
import Star from 'lucide-react-native/icons/star';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import { View } from 'react-native';

import { AREAS_CON_BLOQUES, type AreaConBloques } from '@/shared/areas/areas';
import type { EstadoBloque } from '@/shared/bloques/bloque';
import { tituloDe, type BloqueDelDia } from '@/shared/bloques/proveedor';
import { formatearFechaLarga } from '@/shared/fechas/fecha-corta';
import { formatearMinuto } from '@/shared/fechas/hora';
import {
  Boton,
  COLOR,
  COLOR_ESTADO,
  formatearDuracion,
  Marco,
  Tarjeta,
  TarjetaArea,
  Texto,
} from '@/shared/ui';

import { estaAbierto } from '../domain/dia';
import { loQueSeHizo, resumirDia } from '../domain/resumen';

const FOCO: Partial<Readonly<Record<EstadoBloque, string>>> = {
  hecho: 'Foco cumplido',
  parcial: 'Foco cumplido en parte',
};

function TarjetaFoco({ foco }: { readonly foco: BloqueDelDia }) {
  const cumplido = foco.estado === 'hecho';
  const Icono = cumplido ? Check : Star;
  const hecho = cumplido || foco.estado === 'parcial';
  return (
    <Tarjeta className="flex-row items-center gap-3 bg-tinta">
      <View
        className="h-10 w-10 items-center justify-center rounded-pastilla"
        style={{ backgroundColor: cumplido ? COLOR_ESTADO.a_tiempo.texto : COLOR['tinta-media'] }}
      >
        <Icono size={18} color={COLOR.superficie} strokeWidth={2.6} />
      </View>
      <View className="flex-1">
        <Texto variante="etiqueta" className="uppercase text-superficie opacity-80">
          {FOCO[foco.estado] ?? 'Tu foco de hoy'}
        </Texto>
        <Texto peso="negrita" className="text-superficie">
          {tituloDe(foco)}
        </Texto>
        {hecho && foco.detalle ? (
          <Texto variante="secundario" className="text-superficie opacity-80">
            {foco.detalle}
          </Texto>
        ) : null}
      </View>
    </Tarjeta>
  );
}

const CUENTAN_LO_PLANEADO: readonly AreaConBloques[] = ['proyectos', 'aprendizaje'];

/** Qué pasa con ellos si no se cierran (HU-HOY-15, criterio 2). */
function explicarSinCerrar(bloques: readonly BloqueDelDia[]): string {
  const hay = (areas: readonly AreaConBloques[]) =>
    bloques.some(({ area }) => areas.includes(area));
  const partes = [
    hay(CUENTAN_LO_PLANEADO) ? 'proyectos y estudio cuentan el tiempo planeado' : '',
    hay(['lectura']) ? 'lectura no suma páginas' : '',
  ].filter(Boolean);
  const queda = 'Si siguen abiertos a medianoche quedan «sin cerrar»';
  return partes.length > 0 ? `${queda}: ${partes.join('; ')}.` : `${queda}.`;
}

function SinCerrar({
  bloques,
  alCerrar,
}: {
  readonly bloques: readonly BloqueDelDia[];
  readonly alCerrar: (bloque: BloqueDelDia) => void;
}) {
  const { suave, texto } = COLOR_ESTADO.en_riesgo;
  return (
    <View className="gap-3 rounded-tarjeta p-4" style={{ backgroundColor: suave }}>
      <View className="flex-row items-center gap-2">
        <TriangleAlert size={18} color={texto} strokeWidth={2.2} />
        <Texto peso="negrita">
          {bloques.length === 1 ? '1 bloque sin cerrar' : `${bloques.length} bloques sin cerrar`}
        </Texto>
      </View>
      {bloques.map((bloque) => (
        <View key={bloque.id} className="flex-row items-center gap-3">
          <View className="flex-1">
            <Texto peso="negrita">{tituloDe(bloque)}</Texto>
            <Texto variante="secundario">
              {formatearMinuto(bloque.inicio)} a {formatearMinuto(bloque.fin)}
            </Texto>
          </View>
          <Boton
            texto="Cerrar"
            etiqueta={`Cerrar ${tituloDe(bloque)}`}
            alTocar={() => alCerrar(bloque)}
          />
        </View>
      ))}
      <Texto variante="secundario">{explicarSinCerrar(bloques)}</Texto>
    </View>
  );
}

type Props = {
  readonly fecha: string;
  readonly bloques: readonly BloqueDelDia[];
  readonly focoId: string | null;
  readonly alAbrirBloque: (bloque: BloqueDelDia) => void;
  readonly alRegistrar: () => void;
  readonly alVerElDia: () => void;
  readonly alSeguir: () => void;
};

/** Lo que se hizo hoy (HU-HOY-14 y 15). Mockups: Hoy › HdSinCerrar y HdNoche. */
export function ResumenDeLaNoche(props: Props) {
  const { fecha, bloques, focoId, alAbrirBloque, alRegistrar, alVerElDia, alSeguir } = props;
  const foco = bloques.find(({ id }) => id === focoId);
  // El foco va primero: es lo que se prometió preguntar en la noche.
  const abiertos = bloques
    .filter(({ estado }) => estaAbierto(estado))
    .sort((a, b) => Number(b.id === focoId) - Number(a.id === focoId));
  const { planeados, hechos, parciales, cumplimiento, areas } = resumirDia(bloques);
  return (
    <Marco
      antetitulo={`${formatearFechaLarga(fecha)} · Día cerrado`}
      titulo="Tu día"
      otra={{ texto: 'Ver el día', alTocar: alVerElDia }}
      seguir={{ texto: 'Seguir', alTocar: alSeguir }}
    >
      {abiertos.length > 0 ? <SinCerrar bloques={abiertos} alCerrar={alAbrirBloque} /> : null}
      {foco ? <TarjetaFoco foco={foco} /> : null}
      {cumplimiento === null ? (
        <Texto variante="secundario">Hoy no tenías bloques planeados.</Texto>
      ) : (
        <Texto variante="secundario">
          <Texto variante="secundario" peso="negrita" className="text-tinta">
            {hechos + parciales} de {planeados} {planeados === 1 ? 'bloque' : 'bloques'}
          </Texto>{' '}
          · plan cumplido al {cumplimiento} %
        </Texto>
      )}
      {AREAS_CON_BLOQUES.map((area) => {
        const lineas = loQueSeHizo(bloques.filter((bloque) => bloque.area === area));
        const minutos = areas[area]?.minutos ?? 0;
        return lineas.length > 0 ? (
          <TarjetaArea
            key={area}
            area={area}
            detalle={minutos > 0 ? formatearDuracion(minutos) : undefined}
          >
            {lineas.map((linea, i) => (
              <Texto key={i} variante="secundario">
                {linea}
              </Texto>
            ))}
          </TarjetaArea>
        ) : null;
      })}
      <Boton tipo="contorno" texto="Registrar algo más" alTocar={alRegistrar} />
    </Marco>
  );
}
