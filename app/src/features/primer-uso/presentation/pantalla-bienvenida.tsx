import Calendar from 'lucide-react-native/icons/calendar';
import Clock from 'lucide-react-native/icons/clock';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AREAS_CON_BLOQUES, NOMBRE_AREA } from '@/shared/areas/areas';
import { Boton, Chip, COLOR, ICONO_AREA, Tarjeta, Texto } from '@/shared/ui';

import { TOTAL_PASOS } from '../domain/recorrido';

type Props = { readonly alEmpezar: () => void; readonly alExplorar: () => void };

/** HU-AJU-01. Mockup: Primer uso › JdBienvenida. */
export function PantallaBienvenida({ alEmpezar, alExplorar }: Props) {
  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-5 px-6 pb-4 pt-16">
        <View className="h-16 w-16 items-center justify-center rounded-tarjeta bg-tinta">
          <Calendar size={28} color={COLOR.superficie} strokeWidth={2.2} />
        </View>
        <Texto variante="titulo" accessibilityRole="header">
          Tu día, en una línea de tiempo.
        </Texto>
        <Texto className="text-tinta-media">
          Life OS junta tu gimnasio, tus proyectos, lo que aprendes y lo que lees en el calendario
          de hoy. La app sugiere; tú decides.
        </Texto>
        <View className="flex-row flex-wrap gap-2">
          {AREAS_CON_BLOQUES.map((area) => (
            <Chip key={area} texto={NOMBRE_AREA[area]} tono={area} icono={ICONO_AREA[area]} />
          ))}
        </View>
        <Tarjeta className="flex-row items-center gap-3">
          <Clock size={20} color={COLOR.tinta} strokeWidth={2.2} />
          <View className="flex-1">
            <Texto peso="negrita">Configurarla toma unos 3 minutos</Texto>
            <Texto variante="secundario">
              {TOTAL_PASOS} pasos. Puedes saltar cualquiera y terminar después.
            </Texto>
          </View>
        </Tarjeta>
      </ScrollView>
      <View className="gap-3 p-4">
        <Boton texto="Empezar" alTocar={alEmpezar} />
        <Boton tipo="secundario" texto="Explorar primero" alTocar={alExplorar} />
      </View>
    </SafeAreaView>
  );
}
