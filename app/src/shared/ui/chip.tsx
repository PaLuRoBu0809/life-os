import { Pressable, Text, View } from 'react-native';

import type { Area } from '../areas/areas';
import type { Icono } from './iconos';
import { COLOR, COLOR_AREA, COLOR_ESTADO } from './tokens';

export type EstadoMeta = keyof typeof COLOR_ESTADO;
export type TonoChip = EstadoMeta | Area | 'neutro';

const NEUTRO = { suave: COLOR.relleno, texto: COLOR['tinta-media'] };
const TONOS: Readonly<Record<TonoChip, { readonly suave: string; readonly texto: string }>> = {
  ...COLOR_AREA,
  ...COLOR_ESTADO,
  neutro: NEUTRO,
};

type PropsChip = {
  readonly texto: string;
  readonly tono?: TonoChip;
  readonly icono?: Icono;
};

/** Etiqueta de solo lectura: estado de una meta, área o tipo. */
export function Chip({ texto, tono = 'neutro', icono: Icono }: PropsChip) {
  const { suave, texto: letra } = TONOS[tono];
  return (
    <View
      className="flex-row items-center gap-1 self-start rounded-chip px-2 py-1"
      style={{ backgroundColor: suave }}
    >
      {Icono ? <Icono size={12} color={letra} strokeWidth={2.2} /> : null}
      <Text className="font-negrita text-etiqueta" style={{ color: letra }}>
        {texto}
      </Text>
    </View>
  );
}

type PropsFiltro = {
  readonly texto: string;
  readonly activo: boolean;
  readonly alTocar: () => void;
};

/** Chip que se toca para filtrar. */
export function ChipFiltro({ texto, activo, alTocar }: PropsFiltro) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: activo }}
      onPress={alTocar}
      className={`min-h-[44px] justify-center rounded-pastilla px-4 ${activo ? 'bg-tinta' : 'bg-relleno'}`}
    >
      <Text
        className={`font-semi text-secundario ${activo ? 'text-superficie' : 'text-tinta-media'}`}
      >
        {texto}
      </Text>
    </Pressable>
  );
}
