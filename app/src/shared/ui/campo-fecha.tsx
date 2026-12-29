import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

import { formatearFechaLarga, type FechaIso } from '../fechas/fecha-corta';
import { fechaLocal, inicioDeFecha } from '../fechas/momento';
import { CampoElegir } from './campo-elegir';

type Props = {
  readonly etiqueta: string;
  readonly valor: FechaIso;
  readonly alCambiar: (fecha: FechaIso) => void;
  readonly desde?: FechaIso;
  readonly hasta?: FechaIso;
};

/** Abre el calendario de Android. Cerrarlo sin elegir no cambia nada. */
export function CampoFecha({ etiqueta, valor, alCambiar, desde, hasta }: Props) {
  const elegir = () =>
    DateTimePickerAndroid.open({
      mode: 'date',
      value: inicioDeFecha(valor),
      ...(desde && { minimumDate: inicioDeFecha(desde) }),
      ...(hasta && { maximumDate: inicioDeFecha(hasta) }),
      onValueChange: (_evento, momento) => alCambiar(fechaLocal(momento)),
    });
  return <CampoElegir etiqueta={etiqueta} texto={formatearFechaLarga(valor)} alTocar={elegir} />;
}
