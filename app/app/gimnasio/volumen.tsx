import { router } from 'expo-router';

import { PantallaVolumen } from '@/features/gimnasio';

export default function RutaVolumen() {
  return <PantallaVolumen alVolver={() => router.back()} />;
}
