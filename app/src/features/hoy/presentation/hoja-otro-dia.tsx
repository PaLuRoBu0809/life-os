import { useState } from 'react';
import { View } from 'react-native';

import type { Tramo } from '@/shared/bloques/bloque';
import { formatearFechaLarga } from '@/shared/fechas/fecha-corta';
import { formatearMinuto } from '@/shared/fechas/hora';
import { sumarDias } from '@/shared/fechas/momento';
import { Boton, CampoFecha, formatearDuracion, HojaInferior, Opcion, Texto } from '@/shared/ui';

import { useHuecoParecido } from '../application/consultas';
import { CamposTramo, esValido } from './campos-tramo';

const detalleDe = (hueco: Tramo | null | undefined): string | undefined => {
  if (hueco === undefined) return undefined;
  return hueco ? `Hueco libre a las ${formatearMinuto(hueco.inicio)}` : 'Sin un rato libre así';
};

type Props = {
  readonly titulo: string;
  readonly fecha: string;
  readonly tramo: Tramo;
  readonly alPasar: (fecha: string, tramo: Tramo) => void;
  readonly alQuitar: () => void;
  readonly alCerrar: () => void;
};

/** Elegir a qué día va un bloque, o quitarlo (HU-HOY-10). Mockup: Hoy › HdOtroDia. */
export function HojaOtroDia({ titulo, fecha, tramo, alPasar, alQuitar, alCerrar }: Props) {
  const manana = sumarDias(fecha, 1);
  const pasado = sumarDias(fecha, 2);
  const huecos = {
    manana: useHuecoParecido(manana, tramo),
    pasado: useHuecoParecido(pasado, tramo),
  };
  const [opcion, setOpcion] = useState<'manana' | 'pasado' | 'otro'>('manana');
  const [otro, setOtro] = useState({ fecha: manana, tramo });

  // Sin un rato libre, conserva su hora: el cruce se avisa ese día.
  const destino = {
    manana: { fecha: manana, tramo: huecos.manana ?? tramo },
    pasado: { fecha: pasado, tramo: huecos.pasado ?? tramo },
    otro,
  }[opcion];
  const nombres = {
    manana: `Mañana, ${formatearFechaLarga(manana).toLowerCase()}`,
    pasado: formatearFechaLarga(pasado),
  };

  return (
    <HojaInferior visible titulo="¿A qué día lo pasamos?" alCerrar={alCerrar}>
      <Texto variante="secundario">
        {titulo} · {formatearDuracion(tramo.fin - tramo.inicio)}
      </Texto>
      <View className="gap-3" accessibilityRole="radiogroup">
        {(['manana', 'pasado'] as const).map((cual) => (
          <Opcion
            key={cual}
            titulo={nombres[cual]}
            detalle={detalleDe(huecos[cual])}
            elegida={opcion === cual}
            alElegir={() => setOpcion(cual)}
          />
        ))}
        <Opcion
          titulo="Elegir otro día y hora"
          elegida={opcion === 'otro'}
          alElegir={() => setOpcion('otro')}
        />
      </View>
      {opcion === 'otro' ? (
        <>
          <CampoFecha
            etiqueta="Día"
            valor={otro.fecha}
            desde={manana}
            alCambiar={(elegida) => setOtro({ ...otro, fecha: elegida })}
          />
          <CamposTramo
            tramo={otro.tramo}
            alCambiar={(elegido) => setOtro({ ...otro, tramo: elegido })}
          />
        </>
      ) : null}
      <Boton
        texto={opcion === 'manana' ? 'Pasar a mañana' : 'Pasar a ese día'}
        alTocar={() => {
          if (esValido(destino.tramo)) alPasar(destino.fecha, destino.tramo);
        }}
      />
      <Boton tipo="secundario" texto="Quitarlo de hoy" alTocar={alQuitar} />
    </HojaInferior>
  );
}
