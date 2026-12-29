import X from 'lucide-react-native/icons/x';
import { Pressable, View } from 'react-native';

import { COLOR, ListaOrdenable, moverEnLista, Tarjeta, Texto } from '@/shared/ui';

import type { Rutina } from '../application/consultas';
import type { Paso } from '../domain/ciclo';
import { PuntoDeColor } from './punto-de-color';
import { DESCANSO, verPaso } from './textos';

/** La misma rutina puede ir varias veces: cada paso necesita su propia clave para moverse. */
export type PasoEnEdicion = { readonly clave: string; readonly paso: Paso };

let siguienteClave = 0;
export const enEdicion = (paso: Paso): PasoEnEdicion => {
  siguienteClave += 1;
  return { clave: `paso-${siguienteClave}`, paso };
};

type Props = {
  readonly rutinas: readonly Rutina[];
  readonly pasos: readonly PasoEnEdicion[];
  readonly alCambiar: (pasos: readonly PasoEnEdicion[]) => void;
};

/** Ordenar, quitar y agregar pasos (HU-GYM-06). Mockup: Gimnasio › GdCiclo. */
export function EditorDeCiclo({ rutinas, pasos, alCambiar }: Props) {
  const opciones: readonly Paso[] = [...rutinas.map(({ id }) => id), null];
  return (
    <>
      {pasos.length > 0 ? (
        <Tarjeta className="px-2 py-1">
          <ListaOrdenable
            elementos={pasos.map(({ clave, paso }) => ({
              clave,
              paso,
              nombre: verPaso(rutinas, paso).nombre,
            }))}
            alMover={(desde, hasta) => alCambiar(moverEnLista(pasos, desde, hasta))}
            dibujar={({ clave, paso, nombre }, indice) => (
              <View className="min-h-[52px] flex-row items-center gap-3">
                <Texto variante="secundario" peso="negrita" className="w-6">
                  {indice + 1}
                </Texto>
                <PuntoDeColor color={verPaso(rutinas, paso).color} />
                <Texto peso="negrita" className="flex-1">
                  {nombre}
                </Texto>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Quitar el paso ${indice + 1}, ${nombre}`}
                  onPress={() => alCambiar(pasos.filter((otro) => otro.clave !== clave))}
                  className="h-11 w-11 items-center justify-center active:opacity-70"
                >
                  <X size={18} color={COLOR.inactivo} strokeWidth={2.4} />
                </Pressable>
              </View>
            )}
          />
        </Tarjeta>
      ) : null}
      <Texto variante="etiqueta">AGREGAR AL FINAL</Texto>
      <View className="flex-row flex-wrap gap-2">
        {opciones.map((paso) => {
          const { nombre, color } = verPaso(rutinas, paso);
          return (
            <Pressable
              key={paso ?? DESCANSO}
              accessibilityRole="button"
              accessibilityLabel={`Agregar ${nombre}`}
              onPress={() => alCambiar([...pasos, enEdicion(paso)])}
              className="min-h-[44px] flex-row items-center gap-2 rounded-pastilla border border-borde bg-superficie px-4 active:opacity-80"
            >
              <PuntoDeColor color={color} />
              <Texto variante="secundario" peso="negrita" className="text-tinta">
                {nombre}
              </Texto>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}
