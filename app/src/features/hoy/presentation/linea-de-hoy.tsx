import { View } from 'react-native';

import { minutoDelDia } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';
import { LineaDeTiempo, Texto } from '@/shared/ui';

const SEIS_AM = 6 * 60;
const FIN_DEL_DIA = 24 * 60;

/** El día de hoy, todavía sin bloques: los trae la E12. Mockup: HdHoy. */
export function LineaDeHoy() {
  const ahora = minutoDelDia(useAhora());
  return (
    <View className="gap-2">
      <Texto peso="negrita" accessibilityRole="header">
        Hoy
      </Texto>
      <Texto variante="secundario">Aún no tienes bloques.</Texto>
      <LineaDeTiempo
        ventana={{ inicio: ahora < SEIS_AM ? 0 : SEIS_AM, fin: FIN_DEL_DIA }}
        bloques={[]}
        ahora={ahora}
      />
    </View>
  );
}
