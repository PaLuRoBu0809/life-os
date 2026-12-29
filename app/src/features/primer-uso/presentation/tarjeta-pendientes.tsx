import X from 'lucide-react-native/icons/x';
import { Pressable, View } from 'react-native';

import { COLOR, Texto } from '@/shared/ui';

import { cerrarTarjeta } from '../application/acciones';
import { useRecorrido } from '../application/consultas';
import { pendientes, tarjetaDe, type Paso } from '../domain/recorrido';

/** HU-AJU-06, criterios 2 y 3. Mockup: Primer uso › JdExplorar. */
export function TarjetaPendientes({ alTerminar }: { readonly alTerminar: (paso: Paso) => void }) {
  const estado = useRecorrido();
  const tarjeta = estado && tarjetaDe(estado.recorrido, estado.pasos);
  const primero = estado && pendientes(estado.recorrido, estado.pasos)[0];
  if (!tarjeta || !primero) return null;
  return (
    <View className="gap-3 rounded-tarjeta bg-tinta p-4">
      <View className="flex-row gap-3">
        <View className="flex-1 gap-1">
          <Texto peso="negrita" className="text-superficie">
            {tarjeta.titulo}
          </Texto>
          <Texto variante="secundario" className="text-borde">
            {tarjeta.descripcion}
          </Texto>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar esta tarjeta"
          onPress={() => void cerrarTarjeta()}
          className="h-11 w-11 items-center justify-center rounded-pastilla active:opacity-70"
        >
          <X size={20} color={COLOR.superficie} strokeWidth={2.2} />
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => alTerminar(primero)}
        className="min-h-[44px] items-center justify-center rounded-pastilla bg-superficie active:opacity-80"
      >
        <Texto peso="negrita">Termina de configurar</Texto>
      </Pressable>
    </View>
  );
}
