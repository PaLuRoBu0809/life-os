import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { escribirNumero, leerNumero } from '@/shared/numeros/numero';
import { CampoNumero, Texto } from '@/shared/ui';

import { LIMITES, type Marca } from '../domain/calculos';
import { escribirRir } from './textos';

const OPCIONES_RIR = Array.from({ length: LIMITES.rir.maximo + 1 }, (_, rir) => rir);

const dentro = (valor: number | null, { minimo, maximo }: { minimo: number; maximo: number }) =>
  valor !== null && valor >= minimo && valor <= maximo;

/** Peso, reps y RIR mientras se escriben. `marca` es `null` hasta que están los tres (HU-GYM-11). */
export function useCamposDeMarca(inicial: Marca | null) {
  const [peso, setPeso] = useState(inicial ? escribirNumero(inicial.peso) : '');
  const [reps, setReps] = useState(inicial ? String(inicial.reps) : '');
  const [rir, setRir] = useState<number | null>(inicial?.rir ?? null);
  const [valorPeso, valorReps] = [leerNumero(peso), leerNumero(reps)];
  const completa =
    dentro(valorPeso, LIMITES.peso) &&
    dentro(valorReps, LIMITES.reps) &&
    Number.isInteger(valorReps) &&
    rir !== null;
  return {
    marca: completa ? { peso: valorPeso as number, reps: valorReps as number, rir } : null,
    campos: { peso, setPeso, reps, setReps, rir, setRir },
  };
}

type Props = {
  readonly campos: ReturnType<typeof useCamposDeMarca>['campos'];
  readonly incremento: number;
};

export function CamposDeMarca({ campos, incremento }: Props) {
  const { peso, setPeso, reps, setReps, rir, setRir } = campos;
  return (
    <>
      <View className="flex-row gap-2">
        <CampoNumero
          etiqueta="Peso (kg)"
          texto={peso}
          salto={incremento}
          {...LIMITES.peso}
          alCambiar={setPeso}
        />
        <CampoNumero etiqueta="Reps" texto={reps} salto={1} {...LIMITES.reps} alCambiar={setReps} />
      </View>
      <View className="gap-1">
        <Texto variante="secundario" peso="semi">
          RIR · reps en reserva (0 = al fallo)
        </Texto>
        <View accessibilityRole="radiogroup" className="flex-row gap-2">
          {OPCIONES_RIR.map((opcion) => {
            const elegida = rir === opcion;
            return (
              <Pressable
                key={opcion}
                accessibilityRole="radio"
                accessibilityLabel={`RIR ${escribirRir(opcion)}`}
                accessibilityState={{ checked: elegida }}
                onPress={() => setRir(opcion)}
                className={`h-11 flex-1 items-center justify-center rounded-chip border-2 active:opacity-70 ${elegida ? 'border-tinta bg-tinta' : 'border-borde bg-superficie'}`}
              >
                <Texto peso="negrita" className={elegida ? 'text-superficie' : ''}>
                  {escribirRir(opcion)}
                </Texto>
              </Pressable>
            );
          })}
        </View>
      </View>
    </>
  );
}
