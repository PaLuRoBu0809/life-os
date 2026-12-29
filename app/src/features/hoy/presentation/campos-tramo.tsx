import { View } from 'react-native';

import type { Tramo } from '@/shared/bloques/bloque';
import { CampoHora, Texto } from '@/shared/ui';

type Props = {
  readonly tramo: Tramo;
  readonly alCambiar: (tramo: Tramo) => void;
};

export const esValido = ({ inicio, fin }: Tramo): boolean => fin > inicio;

/** Dos horas. Cambiar el inicio conserva la duración. */
export function CamposTramo({ tramo, alCambiar }: Props) {
  const conError = !esValido(tramo);
  return (
    <>
      <View className="flex-row gap-3">
        <CampoHora
          etiqueta="Empieza"
          valor={tramo.inicio}
          conError={conError}
          alCambiar={(inicio) =>
            alCambiar({ inicio, fin: inicio + Math.max(tramo.fin - tramo.inicio, 0) })
          }
        />
        <CampoHora
          etiqueta="Termina"
          valor={tramo.fin}
          conError={conError}
          alCambiar={(fin) => alCambiar({ ...tramo, fin })}
        />
      </View>
      {conError ? (
        <Texto variante="secundario" accessibilityRole="alert">
          Tiene que terminar después de empezar.
        </Texto>
      ) : null}
    </>
  );
}
