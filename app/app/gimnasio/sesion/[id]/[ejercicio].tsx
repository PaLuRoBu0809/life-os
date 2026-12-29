import { router, useLocalSearchParams } from 'expo-router';

import { PantallaEjercicio } from '@/features/gimnasio';

export default function RutaEjercicio() {
  const { id, ejercicio } = useLocalSearchParams<{ id: string; ejercicio: string }>();
  return (
    <PantallaEjercicio
      // Al pasar al siguiente, la pantalla empieza de cero.
      key={ejercicio}
      bloqueId={id}
      ejercicioId={ejercicio}
      alVolver={() => router.dismissTo(`/gimnasio/sesion/${id}`)}
      alSeguir={(siguiente) => router.replace(`/gimnasio/sesion/${id}/${siguiente}`)}
    />
  );
}
