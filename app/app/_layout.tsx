import '../global.css';

import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { prepararCuenta, useEstadoDeCuenta } from '@/features/cuenta';

SplashScreen.preventAutoHideAsync();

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
  const lista = fuenteLista && cuentaLista;

  useEffect(() => {
    void prepararCuenta();
  }, []);

  useEffect(() => {
    if (lista) SplashScreen.hide();
  }, [lista]);

  if (!lista) return null;
  return <Stack screenOptions={{ headerShown: false }} />;
}
