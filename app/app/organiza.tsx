import { router } from 'expo-router';

import { useAreasActivas } from '@/features/ajustes';
import { PreguntaDeFalta, useQuitarEntreno } from '@/features/gimnasio';
import { PantallaOrganiza } from '@/features/organiza';

export default function RutaOrganiza() {
  const areas = useAreasActivas();
  const { alQuitar, hoja } = useQuitarEntreno();
  return (
    <>
      <PantallaOrganiza alTerminar={() => router.dismissTo('/')} alQuitar={alQuitar}>
        {areas?.includes('gimnasio') ? <PreguntaDeFalta /> : null}
      </PantallaOrganiza>
      {hoja}
    </>
  );
}
