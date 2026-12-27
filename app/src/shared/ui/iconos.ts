import BookOpen from 'lucide-react-native/icons/book-open';
import Dumbbell from 'lucide-react-native/icons/dumbbell';
import House from 'lucide-react-native/icons/house';
import SquareKanban from 'lucide-react-native/icons/square-kanban';
import StickyNote from 'lucide-react-native/icons/sticky-note';
import Target from 'lucide-react-native/icons/target';
import Waypoints from 'lucide-react-native/icons/waypoints';
import type { LucideIcon } from 'lucide-react-native';

import type { Area } from '../areas/areas';

// Se importa ícono por ícono: Metro no descarta los que no se usan si se importa el paquete entero.
export type Icono = LucideIcon;

export const ICONO_HOY: Icono = House;

export const ICONO_AREA: Readonly<Record<Area, Icono>> = {
  gimnasio: Dumbbell,
  proyectos: SquareKanban,
  aprendizaje: Waypoints,
  lectura: BookOpen,
  notas: StickyNote,
  metas: Target,
};
