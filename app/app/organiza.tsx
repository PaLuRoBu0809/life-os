import { router } from 'expo-router';

import { PantallaOrganiza } from '@/features/organiza';

export default function RutaOrganiza() {
  return <PantallaOrganiza alTerminar={() => router.dismissTo('/')} />;
}
