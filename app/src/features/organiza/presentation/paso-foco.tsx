import { View } from 'react-native';

import { NOMBRE_AREA } from '@/shared/areas/areas';
import { tituloDe, type BloqueDelDia } from '@/shared/bloques/proveedor';
import { formatearMinuto } from '@/shared/fechas/hora';
import { Marco, Opcion } from '@/shared/ui';

import { proponerFoco } from '../domain/plan';
import { DE_CUATRO } from './textos';

type Props = {
  readonly bloques: readonly BloqueDelDia[];
  readonly focoId: string | null;
  readonly alElegir: (id: string) => void;
  readonly alVolver: () => void;
  readonly alSeguir: () => void;
};

/** HU-HOY-05. Mockup: Hoy › HdFoco. */
export function PasoFoco({ bloques, focoId, alElegir, alVolver, alSeguir }: Props) {
  const propuesto = proponerFoco(bloques)?.id;
  return (
    <Marco
      pasos={DE_CUATRO(4)}
      antetitulo="Organiza tu día"
      titulo="El foco de hoy"
      descripcion={
        bloques.length > 0
          ? 'Un solo bloque. Sale destacado en Hoy y es lo primero que te pregunto en la noche.'
          : 'Sin bloques no hay foco. Puedes comenzar así y agregar algo desde Hoy.'
      }
      otra={{ texto: 'Atrás', alTocar: alVolver }}
      seguir={{ texto: 'Ver resumen', alTocar: alSeguir }}
    >
      <View accessibilityRole="radiogroup" className="gap-3">
        {bloques.map((bloque) => (
          <Opcion
            key={bloque.id}
            titulo={tituloDe(bloque)}
            detalle={[
              formatearMinuto(bloque.inicio),
              NOMBRE_AREA[bloque.area],
              ...(bloque.id === propuesto ? ['sugerido: es el más largo'] : []),
            ].join(' · ')}
            elegida={focoId === bloque.id}
            alElegir={() => alElegir(bloque.id)}
          />
        ))}
      </View>
    </Marco>
  );
}
