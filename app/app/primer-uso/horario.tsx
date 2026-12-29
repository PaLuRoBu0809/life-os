import { PantallaHorario } from '@/features/primer-uso';
import { irAPaso } from '@/shared/rutas/ir-a-paso';

export default function RutaHorario() {
  return <PantallaHorario alSeguir={irAPaso} />;
}
