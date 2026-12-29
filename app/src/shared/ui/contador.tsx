import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import { Pressable, View } from 'react-native';

import type { Icono } from './iconos';
import { Texto } from './texto';
import { COLOR } from './tokens';

type PropsBoton = {
  readonly icono: Icono;
  readonly etiqueta: string;
  readonly inactivo: boolean;
  readonly alTocar: () => void;
};

function Toque({ icono: Icono, etiqueta, inactivo, alTocar }: PropsBoton) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      accessibilityState={{ disabled: inactivo }}
      disabled={inactivo}
      onPress={alTocar}
      className={`h-11 w-11 items-center justify-center rounded-chip bg-superficie active:opacity-70 ${inactivo ? 'opacity-40' : ''}`}
    >
      <Icono size={16} color={COLOR.tinta} strokeWidth={2.6} />
    </Pressable>
  );
}

type Props = {
  /** De qué es: lo dicen los botones a TalkBack. */
  readonly nombre: string;
  readonly valor: number;
  readonly unidad: string;
  readonly minimo: number;
  readonly maximo: number;
  readonly alCambiar: (valor: number) => void;
};

/** − 4 ser. + */
export function Contador({ nombre, valor, unidad, minimo, maximo, alCambiar }: Props) {
  return (
    <View className="flex-row items-center rounded-chip border-2 border-fondo bg-fondo">
      <Toque
        icono={Minus}
        etiqueta={`Menos ${nombre}`}
        inactivo={valor <= minimo}
        alTocar={() => alCambiar(valor - 1)}
      />
      <Texto
        variante="secundario"
        peso="negrita"
        accessibilityLiveRegion="polite"
        className="min-w-[48px] text-center text-tinta"
      >
        {valor} {unidad}
      </Texto>
      <Toque
        icono={Plus}
        etiqueta={`Más ${nombre}`}
        inactivo={valor >= maximo}
        alTocar={() => alCambiar(valor + 1)}
      />
    </View>
  );
}
