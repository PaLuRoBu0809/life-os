import CircleAlert from 'lucide-react-native/icons/circle-alert';
import Info from 'lucide-react-native/icons/info';
import { Pressable, Text, View } from 'react-native';

import type { Icono } from './iconos';
import { Texto } from './texto';
import { COLOR, COLOR_ESTADO } from './tokens';

export type TipoAviso = 'informacion' | 'atencion' | 'error';

const ESTILO: Readonly<
  Record<TipoAviso, { readonly icono: Icono; readonly fondo: string; readonly color: string }>
> = {
  informacion: { icono: Info, fondo: COLOR.relleno, color: COLOR['tinta-media'] },
  atencion: {
    icono: CircleAlert,
    fondo: COLOR_ESTADO.en_riesgo.suave,
    color: COLOR_ESTADO.en_riesgo.texto,
  },
  error: {
    icono: CircleAlert,
    fondo: COLOR_ESTADO.atrasada.suave,
    color: COLOR_ESTADO.atrasada.texto,
  },
};

type Props = {
  readonly titulo: string;
  readonly descripcion?: string;
  readonly tipo?: TipoAviso;
  readonly accion?: { readonly texto: string; readonly alTocar: () => void };
};

export function Aviso({ titulo, descripcion, tipo = 'informacion', accion }: Props) {
  const { icono: Icono, fondo, color } = ESTILO[tipo];
  return (
    <View
      accessibilityRole={tipo === 'error' ? 'alert' : undefined}
      className="flex-row items-center gap-3 rounded-tarjeta p-4"
      style={{ backgroundColor: fondo }}
    >
      <Icono size={20} color={color} strokeWidth={2.2} />
      <View className="flex-1">
        <Texto peso="negrita">{titulo}</Texto>
        {descripcion ? <Texto variante="secundario">{descripcion}</Texto> : null}
      </View>
      {accion ? (
        <Pressable
          accessibilityRole="button"
          onPress={accion.alTocar}
          className="min-h-[44px] justify-center px-2 active:opacity-70"
        >
          <Text className="font-negrita text-secundario" style={{ color }}>
            {accion.texto}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
