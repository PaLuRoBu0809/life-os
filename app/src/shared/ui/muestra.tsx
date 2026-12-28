import Bell from 'lucide-react-native/icons/bell';
import Calendar from 'lucide-react-native/icons/calendar';
import CircleUser from 'lucide-react-native/icons/circle-user';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AREAS, NOMBRE_AREA } from '../areas/areas';
import { MuestraCompuestos } from './muestra-compuestos';
import {
  Anillo,
  Aviso,
  BarraInferior,
  BarraProgreso,
  Boton,
  BotonFlotante,
  BotonIcono,
  Chip,
  ChipFiltro,
  COLOR_AREA,
  Encabezado,
  ICONO_AREA,
  Pasos,
  TarjetaArea,
  Texto,
  Vacio,
  type Pestana,
} from './index';

const sinAccion = () => undefined;

/** Catálogo de componentes para compararlos con los mockups. Solo se abre en desarrollo. */
export function PantallaMuestra() {
  const [pestana, setPestana] = useState<Pestana>('hoy');
  const [filtro, setFiltro] = useState('Todas');
  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-4 px-4 pb-48 pt-4">
        <Encabezado titulo="Hoy" antetitulo="Martes 22 de diciembre">
          <BotonIcono icono={Calendar} etiqueta="Historial" alTocar={sinAccion} />
          <BotonIcono icono={Bell} etiqueta="Avisos" conPendientes alTocar={sinAccion} />
          <BotonIcono icono={CircleUser} etiqueta="Perfil" alTocar={sinAccion} />
        </Encabezado>
        <Encabezado titulo="Tablero" antetitulo="Proyecto de ejemplo" alVolver={sinAccion} />
        <Pasos actual={2} total={6} />
        <View className="flex-row flex-wrap gap-2">
          <Chip texto="A tiempo" tono="a_tiempo" />
          <Chip texto="En riesgo" tono="en_riesgo" />
          <Chip texto="Atrasada" tono="atrasada" />
          <Chip texto="Por leer" />
          {AREAS.map((area) => (
            <Chip key={area} texto={NOMBRE_AREA[area]} tono={area} icono={ICONO_AREA[area]} />
          ))}
        </View>
        <View className="flex-row gap-2">
          {['Todas', 'Bandeja', 'Etiquetas'].map((texto) => (
            <ChipFiltro
              key={texto}
              texto={texto}
              activo={texto === filtro}
              alTocar={() => setFiltro(texto)}
            />
          ))}
        </View>
        <TarjetaArea area="lectura" detalle="1 meta" alTocar={sinAccion}>
          <Texto variante="cifra">6 de 10 páginas</Texto>
          <BarraProgreso
            valor={0.6}
            esperado={0.75}
            color={COLOR_AREA.lectura.color}
            etiqueta="6 de 10 páginas"
          />
        </TarjetaArea>
        <TarjetaArea area="gimnasio" titulo="Constancia de 28 días">
          <View className="items-center">
            <Anillo
              valor={0.79}
              color={COLOR_AREA.gimnasio.color}
              etiqueta="Constancia: 79 % de 28 días"
            >
              <Texto variante="cifra">79 %</Texto>
            </Anillo>
          </View>
        </TarjetaArea>
        <Aviso titulo="Sin conexión" descripcion="Tus cambios se suben cuando vuelva la red." />
        <Aviso
          tipo="atencion"
          titulo="Dos bloques se cruzan"
          accion={{ texto: 'Revisar', alTocar: sinAccion }}
        />
        <Aviso tipo="error" titulo="No se pudo guardar" descripcion="Inténtalo otra vez." />
        <Vacio
          area="lectura"
          titulo="Empieza con un objetivo pequeño"
          descripcion="Define cuántas páginas lees al día y agrega el libro que tienes a mano."
          accion={{ texto: 'Definir mi objetivo', alTocar: sinAccion }}
        />
        <Boton tipo="secundario" texto="Saltar" alTocar={sinAccion} />
        <MuestraCompuestos />
      </ScrollView>
      <View className="absolute bottom-6 left-4 right-4 gap-4">
        <View className="self-end">
          <BotonFlotante etiqueta="Registro rápido" alTocar={sinAccion} />
        </View>
        <BarraInferior activa={pestana} alCambiar={setPestana} />
      </View>
    </SafeAreaView>
  );
}
