/* global jest */
// Skia dibuja con código nativo, que no existe en Jest: las gráficas se prueban por su resumen y sus datos.
jest.mock('@shopify/react-native-skia', () => ({ useFont: () => null }));
jest.mock('victory-native', () => ({
  CartesianChart: () => null,
  Line: () => null,
  Bar: () => null,
}));

// Almacén seguro en memoria. Cada archivo de prueba empieza vacío.
jest.mock('expo-secure-store', () => {
  const guardado = new Map();
  return {
    getItemAsync: async (clave) => guardado.get(clave) ?? null,
    setItemAsync: async (clave, valor) => void guardado.set(clave, valor),
    deleteItemAsync: async (clave) => void guardado.delete(clave),
  };
});

// Notificaciones: guarda lo programado y concede el permiso.
jest.mock('expo-notifications', () => {
  const programadas = new Map();
  return {
    AndroidImportance: { HIGH: 6 },
    SchedulableTriggerInputTypes: { DATE: 'date' },
    setNotificationHandler: jest.fn(),
    setNotificationChannelAsync: jest.fn(async () => null),
    setNotificationCategoryAsync: jest.fn(async () => null),
    getPermissionsAsync: jest.fn(async () => ({ granted: false, canAskAgain: true })),
    requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
    cancelAllScheduledNotificationsAsync: jest.fn(async () => programadas.clear()),
    scheduleNotificationAsync: jest.fn(async (pedido) => {
      programadas.set(pedido.identifier, pedido);
      return pedido.identifier;
    }),
    getAllScheduledNotificationsAsync: async () => [...programadas.values()],
  };
});

// SQLite nativo: en las pruebas lo reemplaza el de Node (ver entorno-sqlite.js).
jest.mock('@/shared/datos/abrir-nativa', () => ({
  abrirNativa: (archivo) => require('./sqlite').abrirDePrueba(archivo),
}));

// El reloj de Android: elige siempre la hora que diga `global.horaElegida` (minutos), o se cierra sin elegir.
jest.mock('@react-native-community/datetimepicker', () => ({
  DateTimePickerAndroid: {
    open: ({ onValueChange }) => {
      const minuto = globalThis.horaElegida;
      if (minuto !== undefined) onValueChange({}, new Date(2026, 11, 28, 0, minuto));
    },
  },
}));
