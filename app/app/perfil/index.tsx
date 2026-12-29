import { Redirect, router } from 'expo-router';

import { usePerfil } from '@/features/ajustes';
import { ProbarRecordatorio } from '@/features/avisos';
import { MenuDePerfil, useEstadoDeCuenta } from '@/features/cuenta';

export default function RutaPerfil() {
  const estado = useEstadoDeCuenta();
  const perfil = usePerfil();
  // Al cerrar sesión ya no hay perfil que mostrar.
  if (estado.tipo !== 'con_cuenta' && estado.tipo !== 'sin_cuenta') return <Redirect href="/" />;
  return (
    <MenuDePerfil
      estado={estado}
      nombre={perfil?.nombre ?? null}
      alCrearCuenta={() => router.push('/cuenta')}
      alEditarPerfil={() => router.push('/perfil/nombre')}
      alVolver={() => router.dismissTo('/')}
    >
      <ProbarRecordatorio />
    </MenuDePerfil>
  );
}
