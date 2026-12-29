import { Pressable, View } from 'react-native';

import { escribirNumero } from '@/shared/numeros/numero';
import { Tarjeta, Texto } from '@/shared/ui';

import { compararConObjetivo, type Marca } from '../domain/calculos';
import { formatearDescanso } from '../domain/ejercicio';
import type { SerieHecha } from '../domain/sesion';
import { claseDeResultado, conSigno, escribirMarca, escribirRir } from './textos';

type Props = {
  readonly series: readonly SerieHecha[];
  readonly objetivo: Marca | null;
  /** Número de la serie que dio el 1RM de hoy. */
  readonly mejor: number | null;
  readonly alTocar: (numero: number) => void;
};

/** Las series de hoy; tocar una la corrige (HU-GYM-11, criterios 4 y 5). Mockup: Gimnasio › GdRegistro. */
export function TablaDeSeries({ series, objetivo, mejor, alTocar }: Props) {
  return (
    <Tarjeta className="gap-1">
      <View className="flex-row px-2" importantForAccessibility="no-hide-descendants">
        <Texto variante="etiqueta" className="w-10">
          Serie
        </Texto>
        <Texto variante="etiqueta" className="flex-[2]">
          Peso
        </Texto>
        <Texto variante="etiqueta" className="flex-1">
          Reps
        </Texto>
        <Texto variante="etiqueta" className="flex-1">
          RIR
        </Texto>
        <Texto variante="etiqueta" className="w-14">
          Desc.
        </Texto>
        <Texto variante="etiqueta" className="w-8 text-right">
          obj
        </Texto>
      </View>
      {series.map((serie, i) => {
        const numero = i + 1;
        const diferencia = objetivo && compararConObjetivo(serie, objetivo);
        const frente =
          diferencia === null ? '' : `, ${conSigno(diferencia, 'igual')} frente al objetivo`;
        return (
          <Pressable
            key={serie.id}
            accessibilityRole="button"
            accessibilityLabel={`Serie ${numero}: ${escribirMarca(serie)}${frente}. Corregir`}
            onPress={() => alTocar(numero)}
            className={`min-h-[44px] flex-row items-center rounded-chip px-2 active:opacity-70 ${numero === mejor ? 'bg-a_tiempo-suave' : ''}`}
          >
            <Texto peso="negrita" className="w-10 text-tinta-suave">
              {numero}
            </Texto>
            <Texto peso="negrita" className="flex-[2]">
              {serie.peso === 0 ? 'Corporal' : `${escribirNumero(serie.peso)} kg`}
            </Texto>
            <Texto peso="negrita" className="flex-1">
              {serie.reps}
            </Texto>
            <Texto peso="negrita" className="flex-1">
              {escribirRir(serie.rir)}
            </Texto>
            <Texto variante="secundario" className="w-14">
              {serie.descanso === null ? '—' : formatearDescanso(serie.descanso)}
            </Texto>
            <Texto
              variante="secundario"
              peso="negrita"
              className={`w-8 text-right ${diferencia === null ? '' : claseDeResultado(diferencia)}`}
            >
              {diferencia === null ? '—' : conSigno(diferencia, '=')}
            </Texto>
          </Pressable>
        );
      })}
    </Tarjeta>
  );
}
