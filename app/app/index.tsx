import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Pantalla provisional de la E2: la reemplaza la portada de la E6.
export default function RutaInicial() {
  return (
    <SafeAreaView style={estilos.pantalla}>
      <Text accessibilityRole="header">Life OS</Text>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
