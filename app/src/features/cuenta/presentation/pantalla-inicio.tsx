import { useState } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, Dialogo, Encabezado, Tarjeta, Texto } from '@/shared/ui';

import { cerrarSesion } from '../application/acciones';
import { saludar, type EstadoDeCuenta } from '../domain/cuenta';

type Props = {
  readonly estado: Extract<EstadoDeCuenta, { tipo: 'sin_cuenta' | 'con_cuenta' }>;
  readonly alCrearCuenta: () => void;
};

/** Provisional: Hoy la reemplaza en la E12 y la cuenta pasa a Ajustes en la E40. Mockup: JdSinCuenta. */
export function PantallaInicio({ estado, alCrearCuenta }: Props) {
  const [preguntando, setPreguntando] = useState(false);
  const cuenta = estado.tipo === 'con_cuenta' ? estado.cuenta : null;

  const confirmarSalida = () => {
    setPreguntando(false);
    void cerrarSesion();
  };

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-4 p-4">
        <Encabezado titulo={saludar(cuenta?.nombre ?? null)} />
        {cuenta ? (
          <Tarjeta>
            <Texto peso="negrita">Tu cuenta</Texto>
            <Texto variante="secundario">{cuenta.correo ?? 'Entraste con Google.'}</Texto>
          </Tarjeta>
        ) : (
          <Tarjeta>
            <Texto peso="negrita">Solo en este teléfono</Texto>
            <Texto variante="secundario">
              No hay respaldo. Si pierdes o cambias el teléfono, pierdes tus datos.
            </Texto>
          </Tarjeta>
        )}
        {cuenta ? (
          <Boton tipo="secundario" texto="Cerrar sesión" alTocar={() => setPreguntando(true)} />
        ) : (
          <Boton texto="Crear mi cuenta" alTocar={alCrearCuenta} />
        )}
      </ScrollView>
      <Dialogo
        visible={preguntando}
        titulo="¿Cerrar sesión?"
        descripcion="Puedes volver a entrar cuando quieras con la misma cuenta."
        textoAccion="Cerrar sesión"
        alConfirmar={confirmarSalida}
        alCancelar={() => setPreguntando(false)}
      />
    </SafeAreaView>
  );
}
