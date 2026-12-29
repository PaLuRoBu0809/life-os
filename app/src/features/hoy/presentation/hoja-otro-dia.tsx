import Check from 'lucide-react-native/icons/check';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import type { Tramo } from '@/shared/bloques/bloque';
import { formatearFechaLarga } from '@/shared/fechas/fecha-corta';
import { formatearMinuto } from '@/shared/fechas/hora';
import { sumarDias } from '@/shared/fechas/momento';
import { Boton, CampoFecha, COLOR, formatearDuracion, HojaInferior, Texto } from '@/shared/ui';

import { useHuecoParecido } from '../application/consultas';
import { CamposTramo, esValido } from './campos-tramo';

type OpcionProps = {
  readonly titulo: string;
  readonly detalle?: string;
  readonly elegida: boolean;
  readonly alElegir: () => void;
};

function Opcion({ titulo, detalle, elegida, alElegir }: OpcionProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: elegida }}
      accessibilityLabel={detalle ? `${titulo}. ${detalle}` : titulo}
      onPress={alElegir}
      className={`min-h-[56px] flex-row items-center gap-3 rounded-tarjeta border-2 px-4 py-3 active:opacity-80 ${elegida ? 'border-tinta bg-fondo' : 'border-borde bg-superficie'}`}
    >
      <View className="flex-1">
        <Texto peso="negrita">{titulo}</Texto>
        {detalle ? <Texto variante="secundario">{detalle}</Texto> : null}
      </View>
      <View
        className={`h-6 w-6 items-center justify-center rounded-chip border-2 ${elegida ? 'border-tinta bg-tinta' : 'border-borde'}`}
      >
        {elegida ? <Check size={14} color={COLOR.superficie} strokeWidth={3} /> : null}
      </View>
    </Pressable>
  );
}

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
