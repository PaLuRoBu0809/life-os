import { PantallaAvisos } from '@/features/primer-uso';
import { irAPaso } from '@/shared/rutas/ir-a-paso';

export default function RutaAvisos() {
  return <PantallaAvisos alSeguir={irAPaso} />;
}
