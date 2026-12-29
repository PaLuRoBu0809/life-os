import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChipFiltro, Encabezado, Enlace, Tarjeta, Texto } from '@/shared/ui';

import { cambiarUmbral } from '../application/acciones';
import { useConfiguracion, useMisDatos } from '../application/consultas';
import { NOMBRE_PASO, type PasoDelAsistente } from '../domain/asistente';
import { NOMBRE_FASE } from '../domain/fisico';

const UMBRALES = [1, 2, 3, 4] as const;

type Props = {
  readonly alVolver: () => void;
  readonly alAbrirDatos: () => void;
  /** Lleva a donde se completa ese paso. */
  readonly alAbrirPaso: (paso: Exclude<PasoDelAsistente, 'metas'>) => void;
};

/** Mockup: Gimnasio › GdAjustes. El total de fuerza y los avisos llegan con las metas (E19) y la bandeja (E35). */
export function PantallaAjustesDeGimnasio({ alVolver, alAbrirDatos, alAbrirPaso }: Props) {
  const configuracion = useConfiguracion();
  const datos = useMisDatos();
  if (!configuracion || !datos) return null;
  const { pendientes, umbral } = configuracion;
  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-4 p-4">
        <Encabezado titulo="Ajustes del gimnasio" alVolver={alVolver} />
        <Tarjeta
          className="gap-2"
          etiqueta={`Estatura, medidas y fase: ${datos.fase ? NOMBRE_FASE[datos.fase] : 'sin configurar'}`}
          alTocar={alAbrirDatos}
        >
          <Texto variante="etiqueta">MIS DATOS</Texto>
          <View className="flex-row justify-between gap-3">
            <Texto className="flex-1">Estatura, medidas y fase</Texto>
            <Texto peso="negrita">{datos.fase ? NOMBRE_FASE[datos.fase] : 'Sin configurar'}</Texto>
          </View>
        </Tarjeta>
        {pendientes.length > 0 ? (
          <Tarjeta className="gap-1">
            <Texto variante="etiqueta">PASOS PENDIENTES DE CONFIGURAR · {pendientes.length}</Texto>
            {pendientes.map((paso) => (
              <View key={paso} className="min-h-[44px] flex-row items-center justify-between">
                <Texto>{NOMBRE_PASO[paso]}</Texto>
                {paso === 'metas' ? (
                  <Texto variante="secundario">Cuando tengas historial</Texto>
                ) : (
                  <Enlace
                    texto={`Completar ${NOMBRE_PASO[paso]}`}
                    alTocar={() => alAbrirPaso(paso)}
                  />
                )}
              </View>
            ))}
          </Tarjeta>
        ) : null}
        <Tarjeta className="gap-3">
          <Texto variante="etiqueta">SERIE EFECTIVA · RIR MÁXIMO</Texto>
          <View className="flex-row gap-2">
            {UMBRALES.map((opcion) => (
              <ChipFiltro
                key={opcion}
                texto={`≤ ${opcion}`}
                activo={opcion === umbral}
                alTocar={() => void cambiarUmbral(opcion)}
              />
            ))}
          </View>
          <Texto variante="secundario">
            Cuentan las series que terminas con {umbral} repeticiones en reserva o menos.
          </Texto>
        </Tarjeta>
      </ScrollView>
    </SafeAreaView>
  );
}
