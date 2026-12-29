import { View } from 'react-native';

import { Texto } from './texto';

type Props = { readonly actual: number; readonly total: number };

export function Pasos({ actual, total }: Props) {
  const texto = `Paso ${actual} de ${total}`;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={texto}
      className="flex-row items-center gap-3"
    >
      <View className="flex-1 flex-row gap-1">
        {Array.from({ length: total }, (_, i) => (
          <View
            key={i}
            testID={i < actual ? 'paso-hecho' : 'paso-pendiente'}
            className={`h-[5px] flex-1 rounded-pastilla ${i < actual ? 'bg-tinta' : 'bg-borde'}`}
          />
        ))}
      </View>
      <Texto variante="etiqueta">{texto}</Texto>
    </View>
  );
}
