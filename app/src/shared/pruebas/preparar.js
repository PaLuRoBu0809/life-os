/* global jest */
// Skia dibuja con código nativo, que no existe en Jest: las gráficas se prueban por su resumen y sus datos.
jest.mock('@shopify/react-native-skia', () => ({ useFont: () => null }));
jest.mock('victory-native', () => ({
  CartesianChart: () => null,
  Line: () => null,
  Bar: () => null,
}));
