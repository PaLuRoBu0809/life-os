import { router, useCanGoBack } from 'expo-router';

import { PantallaCuenta, useEstadoDeCuenta } from '@/features/cuenta';

export default function RutaCuenta() {
  const { tipo } = useEstadoDeCuenta();
  const puedeVolver = useCanGoBack();
  return (
    <PantallaCuenta
      alSeguirConCorreo={() => router.push('/cuenta/correo')}
      alVolver={puedeVolver ? router.back : undefined}
      puedeSeguirSinCuenta={tipo !== 'sin_cuenta'}
    />
  );
}
