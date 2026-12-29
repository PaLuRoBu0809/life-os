import { Redirect, router } from 'expo-router';

import { usePerfil } from '@/features/ajustes';
import { PantallaInicio, useEstadoDeCuenta } from '@/features/cuenta';

export default function RutaInicial() {
  const estado = useEstadoDeCuenta();
  const perfil = usePerfil();
  if (estado.tipo === 'cargando') return null;
  if (estado.tipo === 'sin_decidir') return <Redirect href="/cuenta" />;
  return (
    <PantallaInicio
      estado={estado}
      nombre={perfil?.nombre ?? null}
      alCrearCuenta={() => router.push('/cuenta')}
      alEditarPerfil={() => router.push('/perfil')}
    />
  );
}
