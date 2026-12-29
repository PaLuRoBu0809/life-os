import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AREAS_CON_BLOQUES, NOMBRE_AREA, type AreaConBloques } from '@/shared/areas/areas';
import type { Tramo } from '@/shared/bloques/bloque';
import { formatearMinuto } from '@/shared/fechas/hora';
import { Boton, Campo, CampoHora, COLOR_AREA, HojaInferior, ICONO_AREA, Texto } from '@/shared/ui';

import { crearBloque } from '../application/acciones';

const DURACION_SUGERIDA = 60;

type Props = {
  readonly fecha: string;
  readonly hueco: Tramo;
  /** Las que usa la persona. Si no activó ninguna, se ofrecen todas. */
  readonly areas: readonly AreaConBloques[];
  readonly alCerrar: () => void;
};

/** Crear un bloque en un hueco o dejarlo libre (HU-HOY-09). Mockup: Hoy › HdLibre. */
export function HojaHueco({ fecha, hueco, areas, alCerrar }: Props) {
  const [area, setArea] = useState<AreaConBloques | null>(null);
  const [titulo, setTitulo] = useState('');
  const [tramo, setTramo] = useState<Tramo>({
    inicio: hueco.inicio,
    fin: Math.min(hueco.fin, hueco.inicio + DURACION_SUGERIDA),
  });
  const valido = tramo.fin > tramo.inicio;

  const crear = async () => {
    if (!area || !valido) return;
    await crearBloque({ fecha, tramo, area, titulo });
    alCerrar();
  };

  return (
    <HojaInferior visible titulo="¿Qué hacemos con este hueco?" alCerrar={alCerrar}>
      <Texto variante="secundario">
        Libre de {formatearMinuto(hueco.inicio)} a {formatearMinuto(hueco.fin)}
      </Texto>
      <View className="flex-row gap-2">
        {(areas.length > 0 ? areas : AREAS_CON_BLOQUES).map((opcion) => {
          const Icono = ICONO_AREA[opcion];
          const elegida = opcion === area;
          return (
            <Pressable
              key={opcion}
              accessibilityRole="button"
              accessibilityState={{ selected: elegida }}
              onPress={() => setArea(opcion)}
              className={`min-h-[64px] flex-1 items-center justify-center gap-1 rounded-tarjeta border ${elegida ? 'border-tinta' : 'border-fondo'} bg-fondo active:opacity-80`}
            >
              <Icono size={20} color={COLOR_AREA[opcion].texto} strokeWidth={2.2} />
              <Texto variante="etiqueta" numberOfLines={1}>
                {NOMBRE_AREA[opcion]}
              </Texto>
            </Pressable>
          );
        })}
      </View>
      {area ? (
        <>
          <Campo
            etiqueta="¿Qué vas a hacer? (opcional)"
            value={titulo}
            onChangeText={setTitulo}
            maxLength={120}
          />
          <View className="flex-row gap-3">
            <CampoHora
              etiqueta="Empieza"
              valor={tramo.inicio}
              conError={!valido}
              alCambiar={(inicio) =>
                setTramo({ inicio, fin: Math.max(tramo.fin - tramo.inicio, 0) + inicio })
              }
            />
            <CampoHora
              etiqueta="Termina"
              valor={tramo.fin}
              conError={!valido}
              alCambiar={(fin) => setTramo({ ...tramo, fin })}
            />
          </View>
          {valido ? null : (
            <Texto variante="secundario" accessibilityRole="alert">
              Tiene que terminar después de empezar.
            </Texto>
          )}
          <Boton texto="Crear bloque" alTocar={() => void crear()} />
        </>
      ) : null}
      <Boton tipo="secundario" texto="Dejarlo libre" alTocar={alCerrar} />
    </HojaInferior>
  );
}
