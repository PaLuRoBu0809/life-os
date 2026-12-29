import { router, useLocalSearchParams } from 'expo-router';

import { PantallaBloque } from '@/features/hoy';

export default function RutaBloque() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PantallaBloque id={id} alVolver={() => router.dismissTo('/')} />;
}
