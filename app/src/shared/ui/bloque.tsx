import Check from 'lucide-react-native/icons/check';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import { Pressable, Text, View, type ViewStyle } from 'react-native';

import { NOMBRE_AREA } from '../areas/areas';
import { NOMBRE_ESTADO_BLOQUE, type BloqueEnLinea } from '../bloques/bloque';
import { formatearTramo } from './linea-tiempo-medidas';
import { COLOR, COLOR_AREA, COLOR_ESTADO, COLOR_GOOGLE, TACTIL_MINIMO } from './tokens';

/** Desde este alto caben el título y el detalle en dos renglones. */
const ALTO_DOS_RENGLONES = 40;

type Props = {
  readonly bloque: BloqueEnLinea;
  readonly alto: number;
  /** Se cruza con otro bloque: se avisa, no se corrige solo. */
  readonly cruzado?: boolean;
  readonly alTocar?: (id: string) => void;
  /** Mover sin arrastrar: TalkBack lo ofrece en sus acciones. */
  readonly alMover?: (id: string) => void;
  readonly style?: ViewStyle;
};

function describir({ titulo, detalle, area, estado, foco, ...tramo }: BloqueEnLinea): string {
  const google = area === 'google';
  return [
    titulo,
    google ? 'Google Calendar' : NOMBRE_AREA[area],
    formatearTramo(tramo),
    detalle,
    google ? undefined : NOMBRE_ESTADO_BLOQUE[estado],
    foco ? 'foco del día' : undefined,
  ]
    .filter(Boolean)
    .join(', ');
}

export function Bloque({ bloque, alto, cruzado = false, alTocar, alMover, style }: Props) {
  const { id, titulo, detalle, area, estado, foco = false } = bloque;
  const tono = area === 'google' ? COLOR_GOOGLE : COLOR_AREA[area];
  const hecho = estado === 'hecho';
  const acento = cruzado ? COLOR_ESTADO.en_riesgo.texto : tono.color;
  const apilado = alto >= ALTO_DOS_RENGLONES;
  // Un bloque corto se ve corto, pero se toca como uno de 44.
  const margenTactil = Math.max(0, (TACTIL_MINIMO - alto) / 2);
  const conBorde = foco || cruzado || hecho;

  let fondo: string = tono.suave;
  if (hecho) fondo = COLOR.superficie;
  if (cruzado) fondo = COLOR_ESTADO.en_riesgo.suave;

  let borde: string = COLOR.borde;
  if (cruzado) borde = acento;
  if (foco) borde = COLOR.tinta;

  return (
    <Pressable
      accessibilityRole={alTocar ? 'button' : 'text'}
      accessibilityLabel={describir(bloque) + (cruzado ? ', se cruza con otro bloque' : '')}
      accessibilityActions={alMover && [{ name: 'mover', label: 'Mover o cambiar la duración' }]}
      onAccessibilityAction={({ nativeEvent }) => {
        if (nativeEvent.actionName === 'mover') alMover?.(id);
      }}
      disabled={!alTocar}
      onPress={() => alTocar?.(id)}
      hitSlop={{ top: margenTactil, bottom: margenTactil }}
      className="flex-row overflow-hidden rounded-chip active:opacity-80"
      style={[
        { height: alto, backgroundColor: fondo, borderColor: borde },
        conBorde && { borderWidth: foco ? 2 : 1 },
        style,
      ]}
    >
      <View className="w-[5px]" style={{ backgroundColor: acento }} />
      <View className="flex-1 flex-row items-center gap-2 px-2">
        <View className={`flex-1 ${apilado ? '' : 'flex-row items-center gap-2'}`}>
          <Text
            numberOfLines={1}
            className={`font-negrita text-secundario text-tinta ${apilado ? '' : 'shrink'}`}
          >
            {titulo}
          </Text>
          {detalle ? (
            <Text numberOfLines={1} className="shrink font-media text-etiqueta text-tinta-media">
              {detalle}
            </Text>
          ) : null}
        </View>
        {foco ? <Text className="font-negrita text-etiqueta text-tinta">FOCO</Text> : null}
        {cruzado ? <CircleAlert size={14} color={acento} strokeWidth={2.4} /> : null}
        {hecho ? (
          <View
            className="h-4 w-4 items-center justify-center rounded-pastilla"
            style={{ backgroundColor: tono.texto }}
          >
            <Check size={11} color={COLOR.superficie} strokeWidth={3} />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
