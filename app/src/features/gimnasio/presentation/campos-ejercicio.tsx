import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { escribirNumero, leerNumero } from '@/shared/numeros/numero';
import { Campo, Interruptor, Texto } from '@/shared/ui';

import type { DatosDeEjercicio } from '../application/acciones';
import {
  elegirGrupo,
  formatearDescanso,
  GRUPOS,
  INCREMENTO_MAXIMO,
  leerDescanso,
  NOMBRE_GRUPO,
  SUGERIDO,
  type Ejercicio,
  type Grupo,
} from '../domain/ejercicio';

/** Lo escrito en la ficha de un ejercicio, sin su nombre. */
export function useCamposDeEjercicio(inicial: Ejercicio | null) {
  const [descanso, setDescanso] = useState(
    formatearDescanso(inicial?.descanso ?? SUGERIDO.descanso),
  );
  const [salto, setSalto] = useState(escribirNumero(inicial?.incremento ?? SUGERIDO.incremento));
  const [vibrar, setVibrar] = useState(inicial?.vibrar ?? true);
  const [grupos, setGrupos] = useState<readonly Grupo[]>(
    inicial ? [inicial.grupo, ...(inicial.secundario ? [inicial.secundario] : [])] : [],
  );
  const segundos = leerDescanso(descanso);
  const kilos = leerNumero(salto);
  const incremento = kilos !== null && kilos > 0 && kilos <= INCREMENTO_MAXIMO ? kilos : null;
  const [grupo, secundario = null] = grupos;
  /** `null`: falta algo o no se entiende. */
  const datos: Omit<DatosDeEjercicio, 'nombre'> | null =
    grupo && segundos !== null && incremento !== null
      ? { grupo, secundario, descanso: segundos, vibrar, incremento }
      : null;
  return {
    datos,
    campos: {
      descanso,
      setDescanso,
      errorDescanso: segundos === null ? 'De 0:05 a 15:00.' : null,
      salto,
      setSalto,
      errorSalto: incremento === null ? 'Hasta 50 kg.' : null,
      vibrar,
      setVibrar,
      grupos,
      setGrupos,
    },
  };
}

type Props = {
  readonly campos: ReturnType<typeof useCamposDeEjercicio>['campos'];
  /** Campo de series, si se está agregando a una rutina. */
  readonly series?: { readonly texto: string; readonly alCambiar: (texto: string) => void };
};

/** HU-GYM-04 y 05. Mockup: Gimnasio › GdAgregar. */
export function CamposDeEjercicio({ campos, series }: Props) {
  const [principal, secundario] = campos.grupos;
  return (
    <>
      <View className="flex-row gap-3">
        {series ? (
          <View className="flex-1">
            <Campo
              etiqueta="Series"
              keyboardType="number-pad"
              maxLength={2}
              value={series.texto}
              onChangeText={series.alCambiar}
            />
          </View>
        ) : null}
        <View className="flex-1">
          <Campo
            etiqueta="Descanso"
            keyboardType="numbers-and-punctuation"
            maxLength={5}
            value={campos.descanso}
            error={campos.errorDescanso}
            onChangeText={campos.setDescanso}
          />
        </View>
        <View className="flex-1">
          <Campo
            etiqueta="Salto (kg)"
            keyboardType="decimal-pad"
            maxLength={5}
            value={campos.salto}
            error={campos.errorSalto}
            onChangeText={campos.setSalto}
          />
        </View>
      </View>
      <Texto variante="secundario">
        El salto es lo que suma cada toque de + al registrar: 2,5 en barra, 2 en mancuernas, 1 en
        máquina.
      </Texto>
      <Texto variante="secundario" peso="negrita" className="text-tinta">
        {principal
          ? `Grupo muscular: ${NOMBRE_GRUPO[principal]}${secundario ? ` · secundario ${NOMBRE_GRUPO[secundario]}` : ''}`
          : 'Elige el grupo muscular principal'}
      </Texto>
      <View className="flex-row flex-wrap gap-2">
        {GRUPOS.map((grupo) => {
          const cual =
            grupo === principal ? 'principal' : grupo === secundario ? 'secundario' : null;
          return (
            <Pressable
              key={grupo}
              accessibilityRole="button"
              accessibilityState={{ selected: cual !== null }}
              accessibilityLabel={cual ? `${NOMBRE_GRUPO[grupo]}, ${cual}` : NOMBRE_GRUPO[grupo]}
              onPress={() => campos.setGrupos(elegirGrupo(campos.grupos, grupo))}
              className={`min-h-[44px] justify-center rounded-pastilla border-2 px-4 active:opacity-80 ${
                cual === 'principal'
                  ? 'border-gimnasio-color bg-gimnasio-suave'
                  : cual === 'secundario'
                    ? 'border-dashed border-proyectos-color bg-superficie'
                    : 'border-borde bg-superficie'
              }`}
            >
              <Texto variante="secundario" peso="semi" className="text-tinta">
                {NOMBRE_GRUPO[grupo]}
              </Texto>
            </Pressable>
          );
        })}
      </View>
      <Interruptor
        titulo="Vibrar al terminar el descanso"
        descripcion="Apagado, el cronómetro cuenta igual."
        activo={campos.vibrar}
        alCambiar={campos.setVibrar}
      />
    </>
  );
}
