import { Pressable } from 'react-native';

import { Texto } from '@/shared/ui';

/** Ir a Hoy sin organizar. En Hoy queda una tarjeta para volver. */
export function AhoraNo({ alTocar }: { readonly alTocar: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={alTocar}
      className="min-h-[44px] items-center justify-center active:opacity-70"
    >
      <Texto variante="secundario" peso="semi" className="underline">
        Ahora no
      </Texto>
    </Pressable>
  );
}
