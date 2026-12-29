import { router, useLocalSearchParams } from 'expo-router';

import { PantallaSesion } from '@/features/gimnasio';

/** `id` es el del bloque. */
export default function RutaSesion() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <PantallaSesion
      bloqueId={id}
      alVolver={() => router.dismissTo('/')}
      alAbrirEjercicio={(ejercicio) => router.push(`/gimnasio/sesion/${id}/${ejercicio}`)}
      alCrearRutina={() => router.push('/gimnasio/rutina/nueva')}
    />
  );
}
