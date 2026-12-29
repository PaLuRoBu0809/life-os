import { SafeAreaView } from 'react-native-safe-area-context';

import { NOMBRE_AREA, type AreaConBloques } from '../areas/areas';
import { Encabezado } from './encabezado';
import { Vacio } from './vacio';

/** Provisional: una pestaña cuya sección todavía no se construye. */
export function SeccionPronto({ area }: { readonly area: AreaConBloques }) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 gap-4 bg-fondo p-4">
      <Encabezado titulo={NOMBRE_AREA[area]} />
      <Vacio
        area={area}
        titulo="Disponible pronto"
        descripcion="Mientras tanto, crea sus bloques desde Hoy y ciérralos con un toque."
      />
    </SafeAreaView>
  );
}
