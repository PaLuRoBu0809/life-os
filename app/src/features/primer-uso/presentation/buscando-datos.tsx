import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, Texto } from '@/shared/ui';

/** Al entrar con una cuenta: puede que ya esté configurada en otro teléfono. */
export function BuscandoDatos({ alSeguir }: { readonly alSeguir: () => void }) {
  return (
    <SafeAreaView className="flex-1 justify-center gap-4 bg-fondo p-6">
      <Texto variante="titulo" accessibilityRole="header">
        Buscando tus datos
      </Texto>
      <Texto className="text-tinta-media" accessibilityLiveRegion="polite">
        Si ya usas Life OS con esta cuenta, aparecen en unos segundos.
      </Texto>
      <Boton tipo="secundario" texto="Seguir sin esperar" alTocar={alSeguir} />
    </SafeAreaView>
  );
}
