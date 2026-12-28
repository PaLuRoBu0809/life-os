import { router } from 'expo-router';

import { PantallaCuenta, useEstadoDeCuenta } from '@/features/cuenta';

export default function RutaCuenta() {
  const { tipo } = useEstadoDeCuenta();
  return (
    <PantallaCuenta
      alSeguirConCorreo={() => router.push('/cuenta/correo')}
      alVolver={router.canGoBack() ? router.back : undefined}
      puedeSeguirSinCuenta={tipo !== 'sin_cuenta'}
    />
  );
}
