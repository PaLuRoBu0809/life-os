import { router } from 'expo-router';

import { PantallaConstancia } from '@/features/gimnasio';

export default function RutaConstancia() {
  return (
    <PantallaConstancia
      alVolver={() => router.back()}
      alArmarCiclo={() => router.push('/gimnasio/ciclo')}
    />
  );
}
