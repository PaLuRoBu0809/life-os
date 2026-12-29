import { router, useLocalSearchParams } from 'expo-router';

import { PantallaFicha } from '@/features/gimnasio';

export default function RutaFicha() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PantallaFicha id={id} alVolver={() => router.back()} />;
}
