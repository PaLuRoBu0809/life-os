import CircleAlert from 'lucide-react-native/icons/circle-alert';
import { Modal, Pressable, View } from 'react-native';

import { Boton } from './boton';
import type { Icono } from './iconos';
import { Texto } from './texto';
import { COLOR, COLOR_ESTADO } from './tokens';

type Props = {
  readonly visible: boolean;
  readonly titulo: string;
  readonly descripcion: string;
  readonly icono?: Icono;
  /** `peligro`: borra o no se puede deshacer. */
  readonly tipo?: 'normal' | 'peligro';
  /** Di qué pasa ("Borrar nota"), no "Aceptar". */
  readonly textoAccion: string;
  readonly alConfirmar: () => void;
  readonly alCancelar: () => void;
};

/** Confirmación de lo que cambia el plan o borra (DR-06). Lo reversible usa `TarjetaDeshacer`. */
export function Dialogo({
  visible,
  titulo,
  descripcion,
  icono: Icono = CircleAlert,
  tipo = 'normal',
  textoAccion,
  alConfirmar,
  alCancelar,
}: Props) {
  const peligro = tipo === 'peligro';
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={alCancelar}
    >
      <View className="flex-1 items-center justify-center px-6">
        <Pressable
          importantForAccessibility="no"
          accessible={false}
          onPress={alCancelar}
          className="absolute bottom-0 left-0 right-0 top-0 bg-velo"
        />
        <View
          accessibilityViewIsModal
          className="w-full max-w-[400px] gap-3 rounded-hoja bg-superficie p-5"
        >
          <View
            className="h-11 w-11 items-center justify-center rounded-chip"
            style={{ backgroundColor: peligro ? COLOR_ESTADO.atrasada.suave : COLOR.relleno }}
          >
            <Icono
              size={22}
              color={peligro ? COLOR_ESTADO.atrasada.texto : COLOR.tinta}
              strokeWidth={2.2}
            />
          </View>
          <Texto variante="cifra" accessibilityRole="header">
            {titulo}
          </Texto>
          <Texto variante="secundario">{descripcion}</Texto>
          <View className="mt-2 flex-row gap-3">
            <View className="flex-1">
              <Boton tipo="secundario" texto="Cancelar" alTocar={alCancelar} />
            </View>
            <View className="flex-1">
              <Boton
                tipo={peligro ? 'peligro' : 'principal'}
                texto={textoAccion}
                alTocar={alConfirmar}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
