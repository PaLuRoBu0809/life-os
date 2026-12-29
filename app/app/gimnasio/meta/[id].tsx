import { router, useLocalSearchParams } from 'expo-router';

import { PantallaMeta, TIPOS_META } from '@/features/gimnasio';

export default function RutaMeta() {
  const { id, tipo } = useLocalSearchParams<{ id: string; tipo?: string }>();
  return (
    <PantallaMeta
      id={id === 'nueva' ? null : id}
      tipoInicial={TIPOS_META.find((uno) => uno === tipo)}
      alVolver={() => router.back()}
      alEditarCiclo={() => router.push('/gimnasio/ciclo')}
      alRegistrarPeso={() => router.push('/gimnasio/fisico')}
      alCrearRutina={() => router.push('/gimnasio/rutina/nueva')}
    />
  );
}
