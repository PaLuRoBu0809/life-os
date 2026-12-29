import { Pressable, View } from 'react-native';

import { sumarDias } from '@/shared/fechas/momento';
import { Tarjeta, Texto } from '@/shared/ui';

import type { Rutina } from '../application/consultas';
import { diaEn, recorrerCiclo, type Paso } from '../domain/ciclo';
import { diaYNumero, verPaso } from './textos';

const DIAS_QUE_MUESTRA = 5;

type Props = {
  readonly rutinas: readonly Rutina[];
  readonly pasos: readonly Paso[];
  /** Desde 1. `null`: sin elegir. */
  readonly elegido: number | null;
  readonly hoy: string;
  readonly alElegir: (orden: number) => void;
};

/** En qué paso se está hoy y cómo quedarían los próximos días. Mockup: Gimnasio › GdConfig4. */
export function ElegirPaso({ rutinas, pasos, elegido, hoy, alElegir }: Props) {
  const dias = elegido
    ? recorrerCiclo(
        pasos,
        [diaEn(pasos, hoy, { vuelta: 1, orden: elegido })],
        sumarDias(hoy, DIAS_QUE_MUESTRA),
        sumarDias,
      )
    : [];
  return (
    <>
      <View accessibilityRole="radiogroup" className="flex-row flex-wrap justify-between gap-y-2">
        {pasos.map((paso, i) => {
          const orden = i + 1;
          const { nombre } = verPaso(rutinas, paso);
          return (
            <Pressable
              key={orden}
              accessibilityRole="radio"
              accessibilityState={{ checked: orden === elegido }}
              accessibilityLabel={`Paso ${orden}, ${nombre}`}
              onPress={() => alElegir(orden)}
              className={`min-h-[60px] w-[32%] items-center justify-center rounded-tarjeta border-2 px-1 py-2 active:opacity-80 ${orden === elegido ? 'border-gimnasio-color bg-gimnasio-suave' : 'border-borde bg-superficie'}`}
            >
              <Texto variante="etiqueta">Paso {orden}</Texto>
              <Texto variante="secundario" peso="negrita" className="text-center text-tinta">
                {nombre}
              </Texto>
            </Pressable>
          );
        })}
      </View>
      {dias.length > 0 ? (
        <Tarjeta className="gap-2">
          <Texto variante="etiqueta">ASÍ QUEDARÍAN TUS PRÓXIMOS DÍAS</Texto>
          {dias.map(({ fecha, rutinaId }, i) => (
            <View key={fecha} className="flex-row justify-between gap-3">
              <Texto peso={i === 0 ? 'negrita' : 'normal'}>
                {i === 0 ? `Hoy, ${diaYNumero(fecha).toLowerCase()}` : diaYNumero(fecha)}
              </Texto>
              <Texto
                peso={i === 0 ? 'negrita' : 'normal'}
                className={`flex-1 text-right ${i === 0 ? 'text-gimnasio-texto' : ''}`}
              >
                {verPaso(rutinas, rutinaId).nombre}
              </Texto>
            </View>
          ))}
        </Tarjeta>
      ) : null}
    </>
  );
}
