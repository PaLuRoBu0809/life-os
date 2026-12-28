import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Texto } from './texto';

const AIRE_INFERIOR = 24;

type Props = {
  readonly visible: boolean;
  readonly titulo: string;
  /** Tocar fuera o el botón Atrás de Android. Cerrar nunca guarda. */
  readonly alCerrar: () => void;
  readonly children: ReactNode;
};

export function HojaInferior({ visible, titulo, alCerrar, children }: Props) {
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={alCerrar}
    >
      <KeyboardAvoidingView behavior="padding" className="flex-1 justify-end">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
          onPress={alCerrar}
          className="absolute bottom-0 left-0 right-0 top-0 bg-velo"
        />
        <View
          className="max-h-[85%] rounded-t-hoja bg-superficie px-5 pt-3"
          style={{ paddingBottom: bottom + AIRE_INFERIOR }}
        >
          <View className="mb-4 h-[5px] w-10 self-center rounded-pastilla bg-borde" />
          <Texto variante="cifra" accessibilityRole="header" className="mb-4">
            {titulo}
          </Texto>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-4">
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
