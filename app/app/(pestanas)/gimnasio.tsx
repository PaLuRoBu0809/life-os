import { router, useLocalSearchParams } from 'expo-router';

import { PantallaGimnasio, PESTANAS_DE_GIMNASIO } from '@/features/gimnasio';

export default function RutaGimnasio() {
  const { pestana } = useLocalSearchParams<{ pestana?: string }>();
  return (
    <PantallaGimnasio
      // En la dirección: así un aviso puede abrir Metas.
      pestana={PESTANAS_DE_GIMNASIO.find((una) => una === pestana) ?? 'rutinas'}
      alCambiarPestana={(una) => router.setParams({ pestana: una })}
      alAbrirRutina={(id) => router.push(`/gimnasio/rutina/${id ?? 'nueva'}`)}
      alEditarCiclo={() => router.push('/gimnasio/ciclo')}
      alEntrenar={(bloqueId) => router.push(`/gimnasio/sesion/${bloqueId}`)}
      alAbrirAjustes={() => router.push('/gimnasio/ajustes')}
      alAbrirMeta={(id, tipo) =>
        router.push({ pathname: '/gimnasio/meta/[id]', params: { id: id ?? 'nueva', tipo } })
      }
      alAbrirFicha={(id) => router.push(`/gimnasio/ejercicio/${id}`)}
      alAbrirVolumen={() => router.push('/gimnasio/volumen')}
      alAbrirConstancia={() => router.push('/gimnasio/constancia')}
      alAbrirFisico={() => router.push('/gimnasio/fisico')}
    />
  );
}
