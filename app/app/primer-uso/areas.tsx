import { PantallaAreas } from '@/features/primer-uso';
import { irAPaso } from '@/shared/rutas/ir-a-paso';

export default function RutaAreas() {
  return <PantallaAreas alSeguir={irAPaso} />;
}
