import { router, type Href } from 'expo-router';

import { PantallaHoy } from '@/features/hoy';
import { TarjetaPendientes } from '@/features/primer-uso';
import { rutaDeBloque } from '@/shared/bloques/proveedor';
import { irAPaso } from '@/shared/rutas/ir-a-paso';

export default function RutaHoy() {
  return (
    <PantallaHoy
      // La ruta la decide cada sección: el enrutador no la conoce al compilar.
      alAbrirBloque={(bloque) => router.push(rutaDeBloque(bloque) as Href)}
      alAbrirPerfil={() => router.push('/perfil')}
    >
      <TarjetaPendientes alTerminar={irAPaso} />
    </PantallaHoy>
  );
}
