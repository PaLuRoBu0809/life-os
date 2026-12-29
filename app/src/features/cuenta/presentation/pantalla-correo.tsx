import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, Campo, Encabezado, Texto } from '@/shared/ui';

import { confirmarCodigo, pedirCodigo } from '../application/acciones';
import { LARGO_CODIGO, limpiarCodigo } from '../domain/cuenta';
import { MENSAJE_DE_FALLA, type FallaDeCuenta } from '../domain/errores';

/** Entrar con correo: pide el correo y después el código de 6 dígitos (HU-AJU-18, criterio 1). */
export function PantallaCorreo({ alVolver }: { readonly alVolver: () => void }) {
  const [texto, setTexto] = useState('');
  const [codigo, setCodigo] = useState('');
  /** Correo al que ya se envió un código. */
  const [enviadoA, setEnviadoA] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [falla, setFalla] = useState<FallaDeCuenta | null>(null);
  const error = falla && MENSAJE_DE_FALLA[falla];

  const enviar = async () => {
    setOcupado(true);
    setFalla(null);
    const resultado = await pedirCodigo(enviadoA ?? texto);
    setOcupado(false);
    if (!resultado.ok) return setFalla(resultado.falla);
    setCodigo('');
    setEnviadoA(resultado.valor);
  };

  const confirmar = async (correo: string) => {
    setOcupado(true);
    setFalla(null);
    const resultado = await confirmarCodigo(correo, codigo);
    setOcupado(false);
    if (!resultado.ok) setFalla(resultado.falla);
  };

  const cambiarCorreo = () => {
    setEnviadoA(null);
    setFalla(null);
  };

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-4 p-4">
          {enviadoA ? (
            <>
              <Encabezado titulo="Escribe el código" alVolver={cambiarCorreo} />
              <Texto className="text-tinta-media">
                Te enviamos {LARGO_CODIGO} números a {enviadoA}.
              </Texto>
              <Campo
                etiqueta="Código"
                value={codigo}
                onChangeText={(nuevo) => setCodigo(limpiarCodigo(nuevo))}
                onSubmitEditing={() => void confirmar(enviadoA)}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                autoFocus
                error={error}
              />
              <Boton texto="Entrar" ocupado={ocupado} alTocar={() => void confirmar(enviadoA)} />
              <Boton
                tipo="secundario"
                texto="Enviar otro código"
                ocupado={ocupado}
                alTocar={() => void enviar()}
              />
            </>
          ) : (
            <>
              <Encabezado titulo="Seguir con correo" alVolver={alVolver} />
              <Texto className="text-tinta-media">
                Te enviamos un código para entrar. No necesitas contraseña.
              </Texto>
              <Campo
                etiqueta="Correo"
                value={texto}
                onChangeText={setTexto}
                onSubmitEditing={() => void enviar()}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                autoFocus
                error={error}
              />
              <Boton texto="Enviar código" ocupado={ocupado} alTocar={() => void enviar()} />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
