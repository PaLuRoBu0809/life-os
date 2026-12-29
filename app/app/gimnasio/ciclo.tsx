import { router } from 'expo-router';

import { PantallaCiclo } from '@/features/gimnasio';

export default function RutaCiclo() {
  return <PantallaCiclo alVolver={() => router.back()} />;
}
