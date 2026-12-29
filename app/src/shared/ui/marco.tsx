import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton } from './boton';
import { Pasos } from './pasos';
import { Texto } from './texto';

export type Accion = { readonly texto: string; readonly alTocar: () => void };

type Props = {
  readonly pasos?: { readonly actual: number; readonly total: number };
  readonly antetitulo?: string;
  readonly titulo: string;
  readonly descripcion?: string;
  /** Botón de la izquierda: saltar o volver atrás. */
  readonly otra?: Accion;
  readonly seguir: Accion & { readonly inactivo?: boolean };
  readonly children?: ReactNode;
};

/** Pantalla de un recorrido: contenido arriba y las acciones siempre a la mano abajo. */
export function Marco({ pasos, antetitulo, titulo, descripcion, otra, seguir, children }: Props) {
  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-4 p-4">
        {pasos ? <Pasos {...pasos} /> : null}
        <View className="gap-1">
          {antetitulo ? (
            <Texto variante="etiqueta" className="uppercase">
              {antetitulo}
            </Texto>
          ) : null}
          <Texto variante="titulo" accessibilityRole="header">
            {titulo}
          </Texto>
          {descripcion ? <Texto className="text-tinta-media">{descripcion}</Texto> : null}
        </View>
        {children}
      </ScrollView>
      <View className="flex-row gap-3 p-4">
        {otra ? (
          <View className="flex-1">
            <Boton tipo="secundario" {...otra} />
          </View>
        ) : null}
        <View className="flex-[2]">
          <Boton {...seguir} />
        </View>
      </View>
    </SafeAreaView>
  );
}
