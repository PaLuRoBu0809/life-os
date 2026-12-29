import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

import { formatearMinuto } from '../fechas/hora';
import { minutoDelDia, momentoDelDia } from '../fechas/momento';
import { CampoElegir } from './campo-elegir';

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
  return (
    <CampoElegir
      etiqueta={etiqueta}
      texto={valor === null ? 'Elegir' : formatearMinuto(valor)}
      vacio={valor === null}
      conError={conError}
      alTocar={elegir}
    />
  );
}
