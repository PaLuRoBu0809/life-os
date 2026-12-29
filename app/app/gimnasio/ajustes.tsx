import { router } from 'expo-router';

import { PantallaAjustesDeGimnasio } from '@/features/gimnasio';

const RUTA = {
  datos: '/gimnasio/datos',
  rutinas: '/gimnasio/rutina/nueva',
  ciclo: '/gimnasio/ciclo',
  inicio: '/gimnasio/ciclo',
  metas: '/gimnasio/meta/nueva',
} as const;

export default function RutaAjustesDeGimnasio() {
  return (
    <PantallaAjustesDeGimnasio
      alVolver={() => router.back()}
      alAbrirDatos={() => router.push(RUTA.datos)}
      alAbrirPaso={(paso) => router.push(RUTA[paso])}
    />
  );
}
