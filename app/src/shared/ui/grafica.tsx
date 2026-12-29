import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { useFont } from '@shopify/react-native-skia';
import { View } from 'react-native';
import { Bar, CartesianChart, Line } from 'victory-native';

import { formatearFechaCorta } from '../fechas/fecha-corta';
import {
  anchoDeBarra,
  formatearNumero,
  indicesConRotulo,
  resumirGrafica,
  type PuntoGrafica,
} from './grafica-datos';
import { Texto } from './texto';
import { COLOR, TIPOGRAFIA } from './tokens';

/** "lun 14 dic" mide unos 60 dp: más de cuatro se pisan en un teléfono de 360. */
const MAXIMO_FECHAS = 4;
const RENGLONES = 4;
/** Aire a los lados: media fecha, y media barra como mucho. */
const AIRE_LATERAL = 32;

type Props = {
  readonly titulo: string;
  /** Unidad del eje vertical: "kg", "h", "páginas". */
  readonly unidad: string;
  readonly puntos: readonly PuntoGrafica[];
  readonly color: string;
  readonly tipo?: 'linea' | 'barras';
  readonly alto?: number;
};

/** Gráfica con eje de unidades y fechas completas (DR-03). Los números llegan ya calculados. */
export function Grafica({ titulo, unidad, puntos, color, tipo = 'linea', alto = 200 }: Props) {
  const fuente = useFont(Inter_500Medium, TIPOGRAFIA.etiqueta.tamano);
  const barras = tipo === 'barras';
  const datos = puntos.map(({ valor }, indice) => ({ indice, valor }));
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={resumirGrafica(titulo, unidad, puntos)}
    >
      <Texto variante="etiqueta">{`${titulo} · ${unidad}`}</Texto>
      {datos.length === 0 ? (
        <Texto variante="secundario" className="py-6 text-center">
          Aún no hay datos para esta gráfica.
        </Texto>
      ) : (
        <View style={{ height: alto }}>
          <CartesianChart
            data={datos}
            xKey="indice"
            yKeys={['valor']}
            // Las barras parten de cero: si no, exageran la diferencia.
            domain={barras ? { y: [0] } : undefined}
            domainPadding={{ left: AIRE_LATERAL, right: AIRE_LATERAL, top: 16, bottom: 16 }}
            xAxis={{
              font: fuente,
              tickValues: [...indicesConRotulo(datos.length, MAXIMO_FECHAS)],
              formatXLabel: (indice) => formatearFechaCorta(puntos[indice]?.fecha ?? ''),
              labelColor: COLOR['tinta-suave'],
              lineWidth: 0,
            }}
            yAxis={[
              {
                font: fuente,
                tickCount: RENGLONES,
                formatYLabel: formatearNumero,
                labelColor: COLOR['tinta-suave'],
                lineColor: COLOR.borde,
              },
            ]}
          >
            {({ points, chartBounds }) =>
              barras ? (
                <Bar
                  points={points.valor}
                  chartBounds={chartBounds}
                  color={color}
                  barWidth={anchoDeBarra(
                    chartBounds.right - chartBounds.left - AIRE_LATERAL * 2,
                    datos.length,
                  )}
                  roundedCorners={{ topLeft: 4, topRight: 4 }}
                />
              ) : (
                <Line
                  points={points.valor}
                  color={color}
                  strokeWidth={2.5}
                  strokeCap="round"
                  strokeJoin="round"
                />
              )
            }
          </CartesianChart>
        </View>
      )}
    </View>
  );
}
