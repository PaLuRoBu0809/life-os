import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, Texto } from '@/shared/ui';

// Pantalla provisional: la reemplaza la portada de la E6.
export default function RutaInicial() {
  return (
    <SafeAreaView className="flex-1 items-center justify-center gap-4 bg-fondo">
      <Texto variante="titulo" accessibilityRole="header">
        Life OS
      </Texto>
      {__DEV__ ? (
        <Boton tipo="secundario" texto="Ver componentes" alTocar={() => router.push('/muestra')} />
      ) : null}
    </SafeAreaView>
  );
}
