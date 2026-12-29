import '../global.css';

import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

import { prepararAvisos } from '@/features/avisos';
import { prepararCuenta, useEstadoDeCuenta } from '@/features/cuenta';
import { proveedorDeGimnasio } from '@/features/gimnasio';
import { registrarProveedor } from '@/shared/bloques/proveedor';
import { Aviso } from '@/shared/ui';

SplashScreen.preventAutoHideAsync();
prepararAvisos();
registrarProveedor(proveedorDeGimnasio);

export default function LayoutRaiz() {
  const [cargadas, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  // Si Inter falla, la app abre igual con la fuente del sistema.
  const fuenteLista = cargadas || error !== null;
  const cuentaLista = useEstadoDeCuenta((estado) => estado.tipo !== 'cargando');
  const [fallo, setFallo] = useState(false);
  const lista = fuenteLista && (cuentaLista || fallo);

  const preparar = useCallback(() => {
    prepararCuenta().then(
      () => setFallo(false),
      () => setFallo(true),
    );
  }, []);
  useEffect(preparar, [preparar]);

  useEffect(() => {
    if (lista) SplashScreen.hide();
  }, [lista]);

  if (!lista) return null;
  if (fallo) {
    return (
      <SafeAreaView className="flex-1 justify-center bg-fondo p-4">
        <Aviso
          tipo="error"
          titulo="No pudimos abrir tus datos"
          descripcion="Siguen en el teléfono. Revisa que tengas espacio libre."
          accion={{ texto: 'Reintentar', alTocar: preparar }}
        />
      </SafeAreaView>
    );
  }
  return (
    <GestureHandlerRootView>
      {/* La app solo tiene tema claro: iconos oscuros aunque el teléfono esté en oscuro. */}
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </GestureHandlerRootView>
  );
}
