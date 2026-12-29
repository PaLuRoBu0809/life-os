import { Redirect, router, type Href } from 'expo-router';

import { useAreasActivas } from '@/features/ajustes';
import {
  AvisoDosFaltas,
  TarjetaDescanso,
  TarjetaEntreno,
  TarjetaFalta,
  TarjetaMedidas,
  useDetalleDeEntreno,
  useQuitarEntreno,
} from '@/features/gimnasio';
import { TarjetaConstancia } from '@/features/historial';
import { PantallaHoy } from '@/features/hoy';
import { TarjetaOrganiza, useOrganizaPendiente } from '@/features/organiza';
import { TarjetaPendientes } from '@/features/primer-uso';
import { rutaDeBloque } from '@/shared/bloques/proveedor';
import { irAPaso } from '@/shared/rutas/ir-a-paso';

export default function RutaHoy() {
  const organiza = useOrganizaPendiente();
  const areas = useAreasActivas();
  const { alQuitar, hoja } = useQuitarEntreno();
  const detalleDe = useDetalleDeEntreno();
  if (!organiza) return null;
  if (organiza.version && !organiza.pospuesto) return <Redirect href="/organiza" />;
  return (
    <>
      <PantallaHoy
        alQuitar={alQuitar}
        detalleDe={detalleDe}
        // La ruta la decide cada sección: el enrutador no la conoce al compilar.
        alAbrirBloque={(bloque) => router.push(rutaDeBloque(bloque) as Href)}
        alAbrirPerfil={() => router.push('/perfil')}
      >
        {organiza.version ? <TarjetaOrganiza alAbrir={() => router.push('/organiza')} /> : null}
        {areas?.includes('gimnasio') ? (
          <>
            <TarjetaEntreno
              alAbrirEjercicio={(id, ejercicio) =>
                router.push(`/gimnasio/sesion/${id}/${ejercicio}`)
              }
              alAbrirSesion={(id) => router.push(`/gimnasio/sesion/${id}`)}
            />
            <AvisoDosFaltas />
            <TarjetaFalta />
            <TarjetaDescanso />
            <TarjetaMedidas alRegistrar={() => router.push('/gimnasio/fisico')} />
          </>
        ) : null}
        <TarjetaPendientes alTerminar={irAPaso} />
        <TarjetaConstancia />
      </PantallaHoy>
      {hoja}
    </>
  );
}
