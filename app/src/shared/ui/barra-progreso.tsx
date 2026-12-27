import { View } from 'react-native';

import { aPorcentaje } from './proporcion';

type Props = {
  /** Avance de 0 a 1, ya calculado por el dominio. */
  readonly valor: number;
  readonly color: string;
  /** Qué mide, con su cifra y su meta: "6 de 10 páginas" (DR-02). */
  readonly etiqueta: string;
  /** Avance esperado a hoy, de 0 a 1: dibuja una marca. */
  readonly esperado?: number;
};

export function BarraProgreso({ valor, color, etiqueta, esperado }: Props) {
  const porcentaje = aPorcentaje(valor);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={etiqueta}
      accessibilityValue={{ min: 0, max: 100, now: porcentaje }}
      className="h-3 justify-center"
    >
      <View className="h-2 overflow-hidden rounded-pastilla bg-relleno">
        <View
          testID="barra-relleno"
          className="h-2 rounded-pastilla"
          style={{ width: `${porcentaje}%`, backgroundColor: color }}
        />
      </View>
      {esperado === undefined ? null : (
        <View
          testID="barra-esperado"
          className="absolute h-3 w-[2px] rounded-pastilla bg-tinta"
          style={{ left: `${aPorcentaje(esperado)}%`, marginLeft: -1 }}
        />
      )}
    </View>
  );
}
