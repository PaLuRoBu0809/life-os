import Mail from 'lucide-react-native/icons/mail';
import Smartphone from 'lucide-react-native/icons/smartphone';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, COLOR, Encabezado, LogoGoogle, Texto } from '@/shared/ui';

import { entrarConGoogle, usarSinCuenta } from '../application/acciones';
import { MENSAJE_DE_FALLA, type FallaDeCuenta } from '../domain/errores';

type Props = {
  readonly alSeguirConCorreo: () => void;
  readonly alVolver?: () => void;
  /** Falso si ya la usa sin cuenta: esa opción no haría nada. */
  readonly puedeSeguirSinCuenta: boolean;
};

/** Crear cuenta o seguir sin ella (HU-AJU-18, criterio 1). Mockup: Primer uso › JdCuenta. */
export function PantallaCuenta({ alSeguirConCorreo, alVolver, puedeSeguirSinCuenta }: Props) {
  const [ocupado, setOcupado] = useState(false);
  const [falla, setFalla] = useState<FallaDeCuenta | null>(null);

  const seguirConGoogle = async () => {
    setOcupado(true);
    setFalla(null);
    const resultado = await entrarConGoogle();
    setOcupado(false);
    if (!resultado.ok) setFalla(resultado.falla);
  };

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-4 p-4">
        <Encabezado titulo="Guarda tu progreso" alVolver={alVolver} />
        <Texto className="text-tinta-media">
          Con una cuenta tus datos se respaldan solos y no los pierdes si cambias de teléfono.
        </Texto>
        <Boton
          tipo="contorno"
          texto="Seguir con Google"
          icono={<LogoGoogle />}
          ocupado={ocupado}
          alTocar={() => void seguirConGoogle()}
        />
        <Boton
          tipo="contorno"
          texto="Seguir con correo"
          icono={<Mail size={20} color={COLOR.tinta} strokeWidth={2.2} />}
          ocupado={ocupado}
          alTocar={alSeguirConCorreo}
        />
        {falla ? (
          <Texto variante="secundario" accessibilityRole="alert" accessibilityLiveRegion="polite">
            {MENSAJE_DE_FALLA[falla]}
          </Texto>
        ) : null}
        {puedeSeguirSinCuenta ? (
          <>
            <View
              className="flex-row items-center gap-3"
              importantForAccessibility="no-hide-descendants"
            >
              <View className="h-px flex-1 bg-borde" />
              <Texto variante="secundario">o</Texto>
              <View className="h-px flex-1 bg-borde" />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Usar sin cuenta. Todo queda solo en este teléfono."
              disabled={ocupado}
              onPress={() => void usarSinCuenta()}
              className="flex-row items-center gap-3 rounded-tarjeta bg-superficie p-4 active:opacity-80"
            >
              <View className="h-9 w-9 items-center justify-center rounded-chip bg-relleno">
                <Smartphone size={18} color={COLOR.tinta} strokeWidth={2.2} />
              </View>
              <View className="flex-1">
                <Texto peso="negrita">Usar sin cuenta</Texto>
                <Texto variante="secundario">
                  Todo queda solo en este teléfono. Puedes crear la cuenta después y se sube lo que
                  ya registraste.
                </Texto>
              </View>
            </Pressable>
          </>
        ) : null}
        <Texto variante="secundario" className="text-tinta-suave">
          Tus datos se guardan primero en el teléfono y funcionan sin internet.
        </Texto>
      </ScrollView>
    </SafeAreaView>
  );
}
