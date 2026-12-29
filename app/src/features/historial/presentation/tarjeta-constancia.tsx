import { View } from 'react-native';

import { escribirNumero } from '@/shared/numeros/numero';
import { Tarjeta, Texto } from '@/shared/ui';

import { useConstancia } from '../application/consultas';
import { DIAS_DE_CONSTANCIA } from '../domain/constancia';

/** Sin plan en 28 días no hay nada que medir, y no se muestra. */
export function TarjetaConstancia() {
  const constancia = useConstancia();
  if (!constancia || constancia.porcentaje === null) return null;
  const { porcentaje, cumplidos, planeados } = constancia;
  return (
    <Tarjeta className="flex-row items-center justify-between gap-3">
      <View className="shrink">
        <Texto peso="negrita">Constancia</Texto>
        <Texto variante="secundario">
          {escribirNumero(cumplidos)} de {planeados} {planeados === 1 ? 'bloque' : 'bloques'} en{' '}
          {DIAS_DE_CONSTANCIA} días
        </Texto>
      </View>
      <Texto variante="titulo">{porcentaje} %</Texto>
    </Tarjeta>
  );
}
