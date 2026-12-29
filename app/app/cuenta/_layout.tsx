import { Redirect, Stack } from 'expo-router';
import { useState } from 'react';

import { useEstadoDeCuenta } from '@/features/cuenta';

/** Al entrar con una cuenta, o al elegir seguir sin ella, se sale de la portada. */
export default function LayoutCuenta() {
  const { tipo } = useEstadoDeCuenta();
  const [alAbrir] = useState(tipo);
  if (tipo === 'con_cuenta' || tipo !== alAbrir) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
