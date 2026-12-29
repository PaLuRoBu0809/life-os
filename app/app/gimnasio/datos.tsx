import { router } from 'expo-router';

import { PantallaDatos } from '@/features/gimnasio';

export default function RutaDatos() {
  const volver = () => router.back();
  return (
    <PantallaDatos
      otra={{ texto: 'Cancelar', alTocar: volver }}
      textoSeguir="Guardar"
      alSeguir={volver}
    />
  );
}
