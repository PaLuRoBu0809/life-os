import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { BotonIcono } from './boton-icono';
import { Texto } from './texto';

type Props = {
  readonly titulo: string;
  /** Línea pequeña de arriba: fecha o contexto. */
  readonly antetitulo?: string;
  readonly alVolver?: () => void;
  /** Botones de la derecha. */
  readonly children?: ReactNode;
};

export function Encabezado({ titulo, antetitulo, alVolver, children }: Props) {
  return (
    <View className="flex-row items-center gap-3">
      {alVolver ? <BotonIcono icono={ChevronLeft} etiqueta="Volver" alTocar={alVolver} /> : null}
      <View className="flex-1">
        {antetitulo ? (
          <Texto variante="etiqueta" className="uppercase">
            {antetitulo}
          </Texto>
        ) : null}
        <Texto variante="titulo" accessibilityRole="header">
          {titulo}
        </Texto>
      </View>
      {children ? <View className="flex-row gap-2">{children}</View> : null}
    </View>
  );
}
