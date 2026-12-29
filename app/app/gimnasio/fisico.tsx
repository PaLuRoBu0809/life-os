import { router } from 'expo-router';

import { PantallaFisico } from '@/features/gimnasio';

export default function RutaFisico() {
  return (
    <PantallaFisico
      alVolver={() => router.back()}
      alPonerEstatura={() => router.push('/gimnasio/datos')}
    />
  );
}
