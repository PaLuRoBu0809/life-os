import { Redirect } from 'expo-router';

import { PantallaMuestra } from '@/shared/ui/muestra';

export default function RutaMuestra() {
  if (!__DEV__) return <Redirect href="/" />;
  return <PantallaMuestra />;
}
