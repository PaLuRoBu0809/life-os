import { PantallaPrimerCiclo } from '@/features/primer-uso';
import { irAPaso } from '@/shared/rutas/ir-a-paso';

export default function RutaPrimerCiclo() {
  return <PantallaPrimerCiclo alSeguir={irAPaso} />;
}
