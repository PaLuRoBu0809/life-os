import { router } from 'expo-router';

import { usarSinCuenta } from '@/features/cuenta';
import { dejarParaDespues, PantallaBienvenida } from '@/features/primer-uso';

async function explorar(): Promise<void> {
  await usarSinCuenta();
  await dejarParaDespues();
  router.dismissTo('/');
}

export default function RutaBienvenida() {
  return (
    <PantallaBienvenida
      alEmpezar={() => router.push('/cuenta')}
      alExplorar={() => void explorar()}
    />
  );
}
