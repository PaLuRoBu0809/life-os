import Dumbbell from 'lucide-react-native/icons/dumbbell';
import { Pressable, View } from 'react-native';

import { fechaLocal } from '@/shared/fechas/momento';
import { useAhora } from '@/shared/fechas/usar-ahora';
import { COLOR, Texto } from '@/shared/ui';

import type { Rutina } from '../application/consultas';
import { colorDeRutina, haceCuanto, plural } from './textos';

type Props = {
  readonly rutinas: readonly Rutina[];
  readonly alAbrir: (id: string) => void;
};

/** Cada una con cuántos ejercicios tiene y hace cuánto se hizo (HU-GYM-03, criterio 5). */
export function TarjetasDeRutina({ rutinas, alAbrir }: Props) {
  const hoy = fechaLocal(useAhora());
  return (
    <View className="flex-row flex-wrap justify-between gap-y-3">
      {rutinas.map(({ id, nombre, color, ejercicios, ultima }) => {
        const detalle = `${ejercicios === 0 ? 'Sin ejercicios' : plural(ejercicios, 'ejercicio')} · ${ultima ? haceCuanto(ultima, hoy) : 'sin hacer aún'}`;
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={`${nombre}. ${detalle}. Editar`}
            onPress={() => alAbrir(id)}
            className="w-[48.5%] gap-1 rounded-tarjeta bg-superficie p-4 active:opacity-80"
          >
            <View
              className="mb-1 h-8 w-8 items-center justify-center rounded-chip"
              style={{ backgroundColor: colorDeRutina(color) }}
            >
              <Dumbbell size={16} color={COLOR.superficie} strokeWidth={2.4} />
            </View>
            <Texto peso="negrita">{nombre}</Texto>
            <Texto variante="secundario">{detalle}</Texto>
          </Pressable>
        );
      })}
    </View>
  );
}
