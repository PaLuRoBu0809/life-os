import { router } from 'expo-router';

import { PantallaPerfil } from '@/features/ajustes';

export default function RutaNombre() {
  return <PantallaPerfil alVolver={router.back} />;
}
