import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import { Pressable, TextInput, View } from 'react-native';

import { escribirNumero, leerNumero } from '../numeros/numero';
import type { Icono } from './iconos';
import { Texto } from './texto';
import { COLOR } from './tokens';

type Props = {
  readonly etiqueta: string;
  readonly texto: string;
  /** Cuánto cambia cada toque de − / +. */
  readonly salto: number;
  readonly minimo: number;
  readonly maximo: number;
  readonly alCambiar: (texto: string) => void;
};

/** El valor después de un toque, sin salirse del rango ni arrastrar decimales de más. */
export function saltar(texto: string, cuanto: number, minimo: number, maximo: number): string {
  const valor = Math.round(((leerNumero(texto) ?? 0) + cuanto) * 100) / 100;
  return escribirNumero(Math.min(maximo, Math.max(minimo, valor)));
}

function Toque(props: { icono: Icono; etiqueta: string; alTocar: () => void }) {
  const { icono: Icono, etiqueta, alTocar } = props;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      onPress={alTocar}
      className="h-12 w-11 items-center justify-center rounded-chip bg-superficie active:opacity-70"
    >
      <Icono size={18} color={COLOR.tinta} strokeWidth={2.6} />
    </Pressable>
  );
}

/** − 22,5 + : se toca o se escribe. */
export function CampoNumero({ etiqueta, texto, salto, minimo, maximo, alCambiar }: Props) {
  const mover = (cuanto: number) => alCambiar(saltar(texto, cuanto, minimo, maximo));
  return (
    <View className="flex-1 gap-1">
      <Texto variante="etiqueta" className="text-center">
        {etiqueta}
      </Texto>
      <View className="flex-row items-center rounded-tarjeta border-4 border-fondo bg-fondo">
        <Toque icono={Minus} etiqueta={`Menos ${etiqueta}`} alTocar={() => mover(-salto)} />
        <TextInput
          accessibilityLabel={etiqueta}
          value={texto}
          onChangeText={alCambiar}
          keyboardType={Number.isInteger(salto) && maximo <= 100 ? 'number-pad' : 'decimal-pad'}
          selectTextOnFocus
          maxLength={6}
          className="h-12 min-w-0 flex-1 p-0 text-center font-negrita text-cuerpo text-tinta"
        />
        <Toque icono={Plus} etiqueta={`Más ${etiqueta}`} alTocar={() => mover(salto)} />
      </View>
    </View>
  );
}
