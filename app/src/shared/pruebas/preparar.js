/* global jest */
// Skia dibuja con código nativo, que no existe en Jest: las gráficas se prueban por su resumen y sus datos.
jest.mock('@shopify/react-native-skia', () => ({ useFont: () => null }));
jest.mock('victory-native', () => ({
  CartesianChart: () => null,
  Line: () => null,
  Bar: () => null,
}));

// Reanimated y su hilo, con las versiones de prueba que traen los paquetes.
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
jest.mock('react-native-reanimated', () => {
  const { useState } = require('react');
  const simulado = require('react-native-reanimated/mock');
  // La simulación crea un valor nuevo en cada dibujo; el de verdad lo conserva.
  const useSharedValue = (inicial) => useState(() => simulado.useSharedValue(inicial))[0];
  return { ...simulado, useSharedValue };
});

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
  const presentadas = new Map();
  return {
    AndroidImportance: { HIGH: 6, LOW: 4 },
    SchedulableTriggerInputTypes: { DATE: 'date' },
    setNotificationHandler: jest.fn(),
    setNotificationChannelAsync: jest.fn(async () => null),
    setNotificationCategoryAsync: jest.fn(async () => null),
    getPermissionsAsync: jest.fn(async () => ({ granted: false, canAskAgain: true })),
    requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
    cancelScheduledNotificationAsync: jest.fn(async (id) => void programadas.delete(id)),
    dismissNotificationAsync: jest.fn(async (id) => void presentadas.delete(id)),
    getPresentedNotificationsAsync: async () =>
      [...presentadas.values()].map((request) => ({ request })),
    scheduleNotificationAsync: jest.fn(async (pedido) => {
      // Sin fecha se muestra enseguida.
      (pedido.trigger.type ? programadas : presentadas).set(pedido.identifier, pedido);
      return pedido.identifier;
    }),
    getAllScheduledNotificationsAsync: async () => [...programadas.values()],
    // El último recordatorio que se tocó: `global.recordatorioTocado` (id del bloque).
    useLastNotificationResponse: () => {
      const id = globalThis.recordatorioTocado;
      return id
        ? { notification: { request: { content: { data: { tipo: 'bloque', id } } } } }
        : null;
    },
    clearLastNotificationResponse: () => void (globalThis.recordatorioTocado = undefined),
  };
});

// SQLite nativo: en las pruebas lo reemplaza el de Node (ver entorno-sqlite.js).
jest.mock('@/shared/datos/abrir-nativa', () => ({
  abrirNativa: (archivo) => require('./sqlite').abrirDePrueba(archivo),
}));

// El reloj y el calendario de Android: eligen `global.horaElegida` (minutos) y `global.fechaElegida`
// (`AAAA-MM-DD`), o se cierran sin elegir.
jest.mock('@react-native-community/datetimepicker', () => ({
  DateTimePickerAndroid: {
    open: ({ mode, onValueChange }) => {
      if (mode === 'date') {
        const fecha = globalThis.fechaElegida;
        if (fecha) onValueChange({}, new Date(`${fecha}T12:00:00`));
        return;
      }
      const minuto = globalThis.horaElegida;
      if (minuto !== undefined) onValueChange({}, new Date(2026, 11, 28, 0, minuto));
    },
  },
}));
