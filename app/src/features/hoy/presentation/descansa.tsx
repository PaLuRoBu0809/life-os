import Moon from 'lucide-react-native/icons/moon';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useReglasDeAvisos } from '@/features/avisos';
import type { BloqueDelDia } from '@/shared/bloques/proveedor';
import { formatearMinuto } from '@/shared/fechas/hora';
import { Boton, COLOR, Texto } from '@/shared/ui';

import { contar } from '../domain/resumen';

function decirElDia(bloques: readonly BloqueDelDia[], focoId: string | null): string {
  const { planeados, hechos, parciales } = contar(bloques);
  const cuantos = hechos + parciales;
  if (cuantos === 0) return '';
  const cumplioFoco = bloques.some(({ id, estado }) => id === focoId && estado === 'hecho');
  const nombre = planeados === 1 ? 'bloque' : 'bloques';
  return `Hiciste ${cuantos} de ${planeados} ${nombre}${cumplioFoco ? ' y cumpliste tu foco' : ''}. `;
}

type Props = {
  readonly bloques: readonly BloqueDelDia[];
  readonly focoId: string | null;
  readonly alCerrar: () => void;
};

/** El final del día: sin pendientes de mañana (HU-HOY-14, criterio 4). Mockup: Hoy › HdDescansa. */
export function Descansa({ bloques, focoId, alCerrar }: Props) {
  const { silencioHasta } = useReglasDeAvisos();
  return (
    <SafeAreaView className="flex-1 items-center justify-center gap-4 bg-tinta p-8">
      <View
        className="h-[72px] w-[72px] items-center justify-center rounded-pastilla"
        style={{ backgroundColor: COLOR['tinta-media'] }}
      >
        <Moon size={30} color={COLOR.superficie} strokeWidth={2} />
      </View>
      <Texto variante="titulo" accessibilityRole="header" className="text-superficie">
        Descansa
      </Texto>
      <Texto className="text-center text-superficie opacity-80">
        {decirElDia(bloques, focoId)}Mañana lo organizamos con calma.
      </Texto>
      <Texto variante="secundario" className="text-center text-superficie opacity-80">
        Los avisos quedan en silencio hasta las {formatearMinuto(silencioHasta)}
      </Texto>
      <Boton tipo="secundario" texto="Cerrar" alTocar={alCerrar} />
    </SafeAreaView>
  );
}
