import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Pressable, View } from 'react-native';

import { formatearMinuto } from '../fechas/hora';
import { minutoDelDia, momentoDelDia } from '../fechas/momento';
import { Texto } from './texto';

const MEDIODIA = 12 * 60;

type Props = {
  readonly etiqueta: string;
  /** Minutos desde la medianoche. `null`: aún no elige. */
  readonly valor: number | null;
  readonly alCambiar: (minuto: number) => void;
  readonly conError?: boolean;
};

/** Abre el reloj de Android. Cerrarlo sin elegir no cambia nada. */
export function CampoHora({ etiqueta, valor, alCambiar, conError = false }: Props) {
  const elegir = () =>
    DateTimePickerAndroid.open({
      mode: 'time',
      value: momentoDelDia(new Date(), valor ?? MEDIODIA),
      is24Hour: false,
      onValueChange: (_evento, momento) => alCambiar(minutoDelDia(momento)),
    });
  const texto = valor === null ? 'Elegir' : formatearMinuto(valor);
  return (
    <View className="flex-1 gap-1">
      <Texto variante="etiqueta">{etiqueta}</Texto>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${etiqueta}: ${texto}`}
        onPress={elegir}
        className={`min-h-[48px] justify-center rounded-chip border bg-superficie px-4 active:opacity-80 ${conError ? 'border-atrasada-texto' : 'border-borde'}`}
      >
        <Texto peso="negrita" className={valor === null ? 'text-tinta-suave' : ''}>
          {texto}
        </Texto>
      </Pressable>
    </View>
  );
}
