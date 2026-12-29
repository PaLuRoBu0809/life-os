import X from 'lucide-react-native/icons/x';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Boton, Campo, COLOR, HojaInferior, Texto } from '@/shared/ui';

import { DESCANSO } from './textos';

/** Rutinas por nombre; `null` es Descanso. */
export type PrimerCiclo = {
  readonly pasos: readonly (string | null)[];
  /** Desde 1. */
  readonly empiezaEn: number;
};
export const PRIMER_CICLO_VACIO: PrimerCiclo = { pasos: [], empiezaEn: 1 };

type Props = {
  readonly ciclo: PrimerCiclo;
  readonly alCambiar: (ciclo: PrimerCiclo) => void;
};

/** Armar el ciclo solo con nombres (HU-AJU-07). Mockup: Primer uso › JdGym. */
export function EditorDePrimerCiclo({ ciclo: { pasos, empiezaEn }, alCambiar }: Props) {
  const [nombre, setNombre] = useState<string | null>(null);
  const escrito = nombre?.trim() ?? '';
  const agregar = (paso: string | null) => alCambiar({ pasos: [...pasos, paso], empiezaEn });
  const quitar = (orden: number) =>
    alCambiar({
      pasos: pasos.filter((_, i) => i + 1 !== orden),
      empiezaEn: Math.max(
        1,
        orden < empiezaEn || empiezaEn === pasos.length ? empiezaEn - 1 : empiezaEn,
      ),
    });

  return (
    <>
      <View accessibilityRole="radiogroup" className="gap-2">
        {pasos.map((paso, i) => {
          const orden = i + 1;
          const texto = paso ?? DESCANSO;
          const elegido = orden === empiezaEn;
          return (
            <View
              key={orden}
              className={`flex-row items-center rounded-tarjeta border-2 bg-superficie ${elegido ? 'border-gimnasio-color' : 'border-borde'}`}
            >
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: elegido }}
                accessibilityLabel={`Paso ${orden}, ${texto}. Empiezo hoy aquí`}
                onPress={() => alCambiar({ pasos, empiezaEn: orden })}
                className="min-h-[52px] flex-1 flex-row items-center gap-3 pl-4 active:opacity-80"
              >
                <Texto variante="secundario" peso="negrita" className="w-6">
                  {orden}
                </Texto>
                <Texto peso="semi" className="flex-1">
                  {texto}
                </Texto>
                {elegido ? (
                  <Texto variante="secundario" peso="negrita" className="text-gimnasio-texto">
                    Empiezo hoy
                  </Texto>
                ) : null}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Quitar el paso ${orden}, ${texto}`}
                onPress={() => quitar(orden)}
                className="h-11 w-11 items-center justify-center active:opacity-70"
              >
                <X size={18} color={COLOR.inactivo} strokeWidth={2.4} />
              </Pressable>
            </View>
          );
        })}
      </View>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Boton tipo="contorno" texto="+ Rutina" alTocar={() => setNombre('')} />
        </View>
        <View className="flex-1">
          <Boton tipo="contorno" texto="+ Descanso" alTocar={() => agregar(null)} />
        </View>
      </View>
      <HojaInferior
        visible={nombre !== null}
        titulo="¿Qué rutina sigue?"
        alCerrar={() => setNombre(null)}
      >
        <Campo
          etiqueta="Nombre de la rutina"
          placeholder="Ej. Torso"
          maxLength={40}
          autoFocus
          value={nombre ?? ''}
          onChangeText={setNombre}
        />
        <Texto variante="secundario">
          Si repites un nombre, es la misma rutina otra vez en el ciclo.
        </Texto>
        <Boton
          texto="Agregar rutina"
          inactivo={escrito === ''}
          alTocar={() => {
            agregar(escrito);
            setNombre(null);
          }}
        />
      </HojaInferior>
    </>
  );
}
