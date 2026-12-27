import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { aPorcentaje, limitarProporcion } from './proporcion';
import { COLOR } from './tokens';

type Props = {
  /** Avance de 0 a 1, ya calculado por el dominio. */
  readonly valor: number;
  readonly color: string;
  readonly etiqueta: string;
  readonly tamano?: number;
  readonly grosor?: number;
  readonly children?: ReactNode;
};

export function Anillo({ valor, color, etiqueta, tamano = 96, grosor = 8, children }: Props) {
  const centro = tamano / 2;
  const radio = (tamano - grosor) / 2;
  const contorno = 2 * Math.PI * radio;
  const avance = limitarProporcion(valor);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={etiqueta}
      accessibilityValue={{ min: 0, max: 100, now: aPorcentaje(valor) }}
      className="items-center justify-center"
      style={{ width: tamano, height: tamano }}
    >
      <Svg width={tamano} height={tamano} style={{ position: 'absolute' }}>
        <Circle
          cx={centro}
          cy={centro}
          r={radio}
          fill="none"
          stroke={COLOR.relleno}
          strokeWidth={grosor}
        />
        {avance > 0 ? (
          <Circle
            testID="anillo-avance"
            cx={centro}
            cy={centro}
            r={radio}
            fill="none"
            stroke={color}
            strokeWidth={grosor}
            strokeLinecap="round"
            strokeDasharray={[contorno, contorno]}
            strokeDashoffset={contorno * (1 - avance)}
            transform={`rotate(-90 ${centro} ${centro})`}
          />
        ) : null}
      </Svg>
      {children}
    </View>
  );
}
