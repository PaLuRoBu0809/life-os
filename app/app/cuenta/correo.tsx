import { router } from 'expo-router';

import { PantallaCorreo } from '@/features/cuenta';

export default function RutaCorreo() {
  return <PantallaCorreo alVolver={router.back} />;
}
