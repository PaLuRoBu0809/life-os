import { View } from 'react-native';

import type { Area } from '../areas/areas';
import { Boton } from './boton';
import { ICONO_AREA } from './iconos';
import { Tarjeta } from './tarjeta';
import { Texto } from './texto';
import { COLOR_AREA } from './tokens';

type Props = {
  readonly area: Area;
  readonly titulo: string;
  readonly descripcion: string;
  readonly accion?: { readonly texto: string; readonly alTocar: () => void };
};

export function Vacio({ area, titulo, descripcion, accion }: Props) {
  const Icono = ICONO_AREA[area];
  const { suave, texto } = COLOR_AREA[area];
  return (
    <Tarjeta className="gap-3 py-6">
      <View
        className="h-14 w-14 items-center justify-center self-center rounded-tarjeta"
        style={{ backgroundColor: suave }}
      >
        <Icono size={28} color={texto} strokeWidth={2.2} />
      </View>
      <Texto variante="cifra" className="text-center">
        {titulo}
      </Texto>
      <Texto variante="secundario" className="text-center">
        {descripcion}
      </Texto>
      {accion ? <Boton texto={accion.texto} alTocar={accion.alTocar} /> : null}
    </Tarjeta>
  );
}
