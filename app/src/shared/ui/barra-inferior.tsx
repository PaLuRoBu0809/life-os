import { Pressable, Text, View } from 'react-native';

import { NOMBRE_AREA } from '../areas/areas';
import { ICONO_AREA, ICONO_HOY, type Icono } from './iconos';
import { COLOR, COLOR_AREA, SOMBRA } from './tokens';

/** Cinco pestañas fijas (docs/diseno.md § Navegación). Notas, Metas y Ajustes van en el perfil. */
export const PESTANAS = ['hoy', 'gimnasio', 'proyectos', 'aprendizaje', 'lectura'] as const;
export type Pestana = (typeof PESTANAS)[number];

type Aspecto = {
  readonly nombre: string;
  readonly icono: Icono;
  readonly fondo: string;
  readonly letra: string;
};

const aspecto = (pestana: Pestana): Aspecto =>
  pestana === 'hoy'
    ? { nombre: 'Hoy', icono: ICONO_HOY, fondo: COLOR.tinta, letra: COLOR.superficie }
    : {
        nombre: NOMBRE_AREA[pestana],
        icono: ICONO_AREA[pestana],
        fondo: COLOR_AREA[pestana].suave,
        letra: COLOR_AREA[pestana].texto,
      };

type Props = {
  readonly activa: Pestana;
  readonly alCambiar: (pestana: Pestana) => void;
};

export function BarraInferior({ activa, alCambiar }: Props) {
  return (
    <View
      accessibilityRole="tablist"
      className="min-h-[62px] flex-row items-center justify-between rounded-pastilla bg-superficie px-2"
      style={{ boxShadow: SOMBRA.barra }}
    >
      {PESTANAS.map((pestana) => {
        const { nombre, icono: Icono, fondo, letra } = aspecto(pestana);
        const seleccionada = pestana === activa;
        return (
          <Pressable
            key={pestana}
            accessibilityRole="tab"
            accessibilityLabel={nombre}
            accessibilityState={{ selected: seleccionada }}
            onPress={() => alCambiar(pestana)}
            className={`min-h-[46px] min-w-[46px] flex-row items-center justify-center gap-2 rounded-pastilla ${seleccionada ? 'px-4' : ''}`}
            style={seleccionada ? { backgroundColor: fondo } : undefined}
          >
            <Icono size={21} color={seleccionada ? letra : COLOR.inactivo} strokeWidth={2.2} />
            {seleccionada ? (
              <Text className="font-negrita text-secundario" style={{ color: letra }}>
                {nombre}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
