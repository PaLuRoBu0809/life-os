import { Redirect, router, type Href } from 'expo-router';

import { useAreasActivas } from '@/features/ajustes';
import { TarjetaDescanso } from '@/features/gimnasio';
import { PantallaHoy } from '@/features/hoy';
import { TarjetaOrganiza, useOrganizaPendiente } from '@/features/organiza';
import { TarjetaPendientes } from '@/features/primer-uso';
import { rutaDeBloque } from '@/shared/bloques/proveedor';
import { irAPaso } from '@/shared/rutas/ir-a-paso';

export default function RutaHoy() {
  const organiza = useOrganizaPendiente();
  const areas = useAreasActivas();
  if (!organiza) return null;
  if (organiza.version && !organiza.pospuesto) return <Redirect href="/organiza" />;
  return (
    <PantallaHoy
      // La ruta la decide cada sección: el enrutador no la conoce al compilar.
      alAbrirBloque={(bloque) => router.push(rutaDeBloque(bloque) as Href)}
      alAbrirPerfil={() => router.push('/perfil')}
    >
      {organiza.version ? <TarjetaOrganiza alAbrir={() => router.push('/organiza')} /> : null}
      {areas?.includes('gimnasio') ? <TarjetaDescanso /> : null}
      <TarjetaPendientes alTerminar={irAPaso} />
    </PantallaHoy>
  );
}
