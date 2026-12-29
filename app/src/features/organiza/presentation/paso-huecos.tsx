import { useState } from 'react';
import { View } from 'react-native';

import { useAreasActivas } from '@/features/ajustes';
import { crearBloque, HojaHueco, type Dia } from '@/features/hoy';
import { NOMBRE_AREA } from '@/shared/areas/areas';
import type { Tramo } from '@/shared/bloques/bloque';
import type { BloqueDelDia, Sugerencia } from '@/shared/bloques/proveedor';
import { formatearMinuto } from '@/shared/fechas/hora';
import { Boton, Chip, formatearDuracion, Marco, Tarjeta, Texto } from '@/shared/ui';

import { useSugerencias } from '../application/consultas';
import { claveDe, repartirIdeas, type HuecoConIdea } from '../domain/plan';
import { DE_CUATRO } from './textos';

type TarjetaProps = {
  readonly propuesta: HuecoConIdea;
  readonly alAceptar: (idea: Sugerencia, tramo: Tramo) => void;
  readonly alPedirOtra: () => void;
  readonly alElegir: () => void;
  readonly alDejar: () => void;
};

function TarjetaDeHueco({
  propuesta: { hueco, idea, tramo, hayOtra },
  alAceptar,
  alPedirOtra,
  alElegir,
  alDejar,
}: TarjetaProps) {
  return (
    <Tarjeta className="gap-3">
      <Texto variante="secundario">
        {formatearMinuto(hueco.inicio)} · {formatearDuracion(hueco.fin - hueco.inicio)} libres
      </Texto>
      {idea && tramo ? (
        <>
          <Chip texto={NOMBRE_AREA[idea.area]} tono={idea.area} />
          <Texto peso="negrita">
            {idea.titulo} · {formatearDuracion(idea.minutos)}
            {tramo.inicio === hueco.inicio ? '' : `, a las ${formatearMinuto(tramo.inicio)}`}
          </Texto>
          <Texto variante="secundario">Por qué: {idea.motivo}</Texto>
          <Boton texto="Aceptar" alTocar={() => alAceptar(idea, tramo)} />
        </>
      ) : null}
      <View className="flex-row gap-3">
        <View className="flex-1">
          {idea && hayOtra ? (
            <Boton tipo="secundario" texto="Otra idea" alTocar={alPedirOtra} />
          ) : (
            <Boton tipo="secundario" texto="Poner algo" alTocar={alElegir} />
          )}
        </View>
        <View className="flex-1">
          <Boton tipo="secundario" texto="Dejar libre" alTocar={alDejar} />
        </View>
      </View>
    </Tarjeta>
  );
}

type Props = {
  readonly dia: Dia;
  readonly bloques: readonly BloqueDelDia[];
  readonly huecos: readonly Tramo[];
  readonly alVolver: () => void;
  readonly alSeguir: () => void;
};

/** HU-HOY-04. Mockup: Hoy › HdHuecos. */
export function PasoHuecos({ dia: { fecha }, bloques, huecos, alVolver, alSeguir }: Props) {
  const sugerencias = useSugerencias(fecha, bloques);
  const areas = useAreasActivas();
  const [libres, setLibres] = useState<readonly string[]>([]);
  const [vueltas, setVueltas] = useState<Readonly<Record<string, number>>>({});
  const [llenando, setLlenando] = useState<Tramo | null>(null);
  const propuestas = repartirIdeas(huecos, sugerencias, { libres, vueltas });

  const aceptar = ({ area, titulo, objeto }: Sugerencia, tramo: Tramo) =>
    crearBloque({
      fecha,
      area,
      titulo,
      tramo,
      origen: 'sugerencia',
      ...(objeto && { objeto }),
    });

  return (
    <Marco
      pasos={DE_CUATRO(3)}
      antetitulo="Organiza tu día"
      titulo="Tus huecos libres"
      descripcion={
        propuestas.length > 0
          ? 'Ratos de 30 minutos o más. Lo que no llenes queda libre.'
          : 'No te quedan ratos libres por revisar.'
      }
      otra={{ texto: 'Atrás', alTocar: alVolver }}
      seguir={{ texto: 'Siguiente: foco', alTocar: alSeguir }}
    >
      {propuestas.map((propuesta) => {
        const { hueco } = propuesta;
        const clave = claveDe(hueco);
        return (
          <TarjetaDeHueco
            key={clave}
            propuesta={propuesta}
            alAceptar={(idea, tramo) => void aceptar(idea, tramo)}
            alPedirOtra={() => setVueltas({ ...vueltas, [clave]: (vueltas[clave] ?? 0) + 1 })}
            alElegir={() => setLlenando(hueco)}
            alDejar={() => setLibres([...libres, clave])}
          />
        );
      })}
      {llenando && areas ? (
        <HojaHueco
          fecha={fecha}
          hueco={llenando}
          areas={areas}
          alCerrar={() => setLlenando(null)}
        />
      ) : null}
    </Marco>
  );
}
