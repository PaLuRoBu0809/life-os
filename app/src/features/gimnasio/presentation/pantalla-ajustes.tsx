import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChipFiltro, Encabezado, Enlace, Interruptor, Tarjeta, Texto } from '@/shared/ui';

import { cambiarUmbral } from '../application/acciones';
import { useConfiguracion, useMisDatos } from '../application/consultas';
import { useProgreso } from '../application/consultas-progreso';
import { recordarMedidas } from '../application/metas';
import { NOMBRE_PASO, type PasoDelAsistente } from '../domain/asistente';
import { NOMBRE_FASE } from '../domain/fisico';
import { ElegirTotal } from './elegir-total';

const UMBRALES = [1, 2, 3, 4] as const;

type Props = {
  readonly alVolver: () => void;
  readonly alAbrirDatos: () => void;
  /** Lleva a donde se completa ese paso. */
  readonly alAbrirPaso: (paso: PasoDelAsistente) => void;
};

/** Mockup: Gimnasio › GdAjustes. Qué avisos suenan se elige en la E35. */
export function PantallaAjustesDeGimnasio({ alVolver, alAbrirDatos, alAbrirPaso }: Props) {
  const configuracion = useConfiguracion();
  const datos = useMisDatos();
  const progreso = useProgreso();
  if (!configuracion || !datos || !progreso) return null;
  const deFuerza = progreso.metas.filter(
    ({ tipo, estado }) => tipo === 'fuerza' && estado !== 'cerrada',
  );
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
                <Enlace
                  texto={`Completar ${NOMBRE_PASO[paso]}`}
                  alTocar={() => alAbrirPaso(paso)}
                />
              </View>
            ))}
          </Tarjeta>
        ) : null}
        {deFuerza.length > 0 ? (
          <>
            <Texto variante="etiqueta">TOTAL DE FUERZA · QUÉ EJERCICIOS SUMA</Texto>
            <ElegirTotal metas={deFuerza} />
          </>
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
        <Texto variante="etiqueta">AVISOS</Texto>
        <Interruptor
          titulo="Recordatorio de medidas"
          descripcion="En Hoy, por la mañana: peso 3 veces por semana, cintura y cuello cada 2 semanas"
          activo={progreso.recordarMedidas}
          alCambiar={(recordar) => void recordarMedidas(recordar)}
        />
        <Texto variante="secundario">
          Los récords, las metas en riesgo, los ejercicios estancados y los músculos con poco
          volumen quedan en la bandeja, sin sonar.
        </Texto>
      </ScrollView>
    </SafeAreaView>
  );
}
