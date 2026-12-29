import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NOMBRE_AREA } from '@/shared/areas/areas';
import { formatearMinuto } from '@/shared/fechas/hora';
import {
  Boton,
  Encabezado,
  formatearDuracion,
  Tarjeta,
  TarjetaArea,
  Texto,
  Vacio,
} from '@/shared/ui';

import { cerrarBloque } from '../application/acciones';
import { useBloque } from '../application/consultas';
import { CIERRES, estaAbierto, NOMBRE_CIERRE, type Cierre } from '../domain/dia';

type Props = { readonly id: string; readonly alVolver: () => void };

/**
 * Bloque de un área que aún no tiene herramienta: se cierra con un toque y se puede corregir (HU-HOY-08,
 * decisión R1-2). Lo reemplaza la pantalla de cada sección en R2 y R3. Mockup: Hoy › HdCerrado.
 */
export function PantallaBloque({ id, alVolver }: Props) {
  const bloque = useBloque(id);
  const [corrigiendo, setCorrigiendo] = useState(false);
  if (bloque === undefined) return null;

  const cerrar = async (como: Cierre) => {
    await cerrarBloque(id, como);
    alVolver();
  };

  const contenido = () => {
    if (!bloque) {
      return (
        <Vacio
          area="metas"
          titulo="Este bloque ya no está"
          descripcion="Puede que lo hayas quitado desde otro teléfono."
          accion={{ texto: 'Volver a Hoy', alTocar: alVolver }}
        />
      );
    }
    const abierto = estaAbierto(bloque.estado) || bloque.resumen === null;
    return (
      <>
        <TarjetaArea
          area={bloque.area}
          titulo={bloque.titulo ?? NOMBRE_AREA[bloque.area]}
          detalle={formatearDuracion(bloque.fin - bloque.inicio)}
        >
          <Texto variante="secundario">
            {formatearMinuto(bloque.inicio)} a {formatearMinuto(bloque.fin)}
          </Texto>
        </TarjetaArea>
        {abierto || corrigiendo ? (
          <View className="gap-3">
            <Texto peso="negrita">¿Cómo te fue?</Texto>
            {CIERRES.map((como) => (
              <Boton
                key={como}
                tipo={como === 'hecho' ? 'principal' : 'secundario'}
                texto={NOMBRE_CIERRE[como]}
                alTocar={() => void cerrar(como)}
              />
            ))}
          </View>
        ) : (
          <>
            <Tarjeta className="gap-1">
              <Texto variante="etiqueta">LO QUE REGISTRASTE</Texto>
              <Texto>{bloque.resumen}</Texto>
            </Tarjeta>
            <Boton tipo="contorno" texto="Corregir" alTocar={() => setCorrigiendo(true)} />
          </>
        )}
      </>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-4 p-4">
        <Encabezado titulo="Bloque" alVolver={alVolver} />
        {contenido()}
      </ScrollView>
    </SafeAreaView>
  );
}
