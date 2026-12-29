import { Redirect, router } from 'expo-router';

import { PantallaInicio, useEstadoDeCuenta } from '@/features/cuenta';

export default function RutaInicial() {
  const estado = useEstadoDeCuenta();
  if (estado.tipo === 'cargando') return null;
  if (estado.tipo === 'sin_decidir') return <Redirect href="/cuenta" />;
  return <PantallaInicio estado={estado} alCrearCuenta={() => router.push('/cuenta')} />;
}
