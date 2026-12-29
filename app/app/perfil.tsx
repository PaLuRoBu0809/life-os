import { router } from 'expo-router';

import { PantallaPerfil } from '@/features/ajustes';

export default function RutaPerfil() {
  return <PantallaPerfil alVolver={router.back} />;
}
