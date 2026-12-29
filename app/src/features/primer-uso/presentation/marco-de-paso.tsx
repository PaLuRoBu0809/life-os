import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, Pasos, Texto } from '@/shared/ui';

import { numeroDe, TOTAL_PASOS, type Paso } from '../domain/recorrido';

type Accion = { readonly texto: string; readonly alTocar: () => void };

type Props = {
  readonly paso: Paso;
  readonly titulo: string;
  readonly descripcion: string;
  readonly saltar?: Accion;
  readonly seguir: Accion;
  readonly children: ReactNode;
};

export function MarcoDePaso({ paso, titulo, descripcion, saltar, seguir, children }: Props) {
  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-4 p-4">
        <Pasos actual={numeroDe(paso)} total={TOTAL_PASOS} />
        <View className="gap-1">
          <Texto variante="titulo" accessibilityRole="header">
            {titulo}
          </Texto>
          <Texto className="text-tinta-media">{descripcion}</Texto>
        </View>
        {children}
      </ScrollView>
      <View className="flex-row gap-3 p-4">
        {saltar ? (
          <View className="flex-1">
            <Boton tipo="secundario" {...saltar} />
          </View>
        ) : null}
        <View className="flex-[2]">
          <Boton {...seguir} />
        </View>
      </View>
    </SafeAreaView>
  );
}
