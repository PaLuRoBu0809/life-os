const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

module.exports = withNativeWind(getDefaultConfig(__dirname), {
  input: './global.css',
  // En nativo NativeWind usa 1rem = 14; con 16 los espacios quedan en múltiplos de 4 (docs/diseno.md).
  inlineRem: 16,
});
