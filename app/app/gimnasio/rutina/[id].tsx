import { router, useLocalSearchParams } from 'expo-router';

import { PantallaRutina } from '@/features/gimnasio';

export default function RutaRutina() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PantallaRutina id={id === 'nueva' ? null : id} alVolver={() => router.back()} />;
}
