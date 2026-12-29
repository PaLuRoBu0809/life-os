import { router } from 'expo-router';

import { PantallaGimnasio } from '@/features/gimnasio';

export default function RutaGimnasio() {
  return (
    <PantallaGimnasio
      alAbrirRutina={(id) => router.push(`/gimnasio/rutina/${id ?? 'nueva'}`)}
      alEditarCiclo={() => router.push('/gimnasio/ciclo')}
      alAbrirAjustes={() => router.push('/gimnasio/ajustes')}
    />
  );
}
