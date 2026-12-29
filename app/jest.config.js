const { realpathSync } = require('node:fs');

// En Windows, si la terminal abre la carpeta como `c:\` en vez de `C:\`, Jest carga React dos veces
// y fallan los hooks. Se normaliza la ruta antes de empezar.
const raiz = realpathSync.native(__dirname);
if (process.cwd() !== raiz) process.chdir(raiz);

// PowerSync y uuid se publican como ESM: Jest los convierte, como a los paquetes de Expo.
const { transformIgnorePatterns } = require('jest-expo/jest-preset');
const convertir = transformIgnorePatterns.map((patron) =>
  patron.replace('(?!(', '(?!(@powersync|uuid|'),
);

/** @type {import('jest').Config} */
module.exports = {
  rootDir: raiz,
  preset: 'jest-expo',
  // El primer dibujo de cada archivo carga React Native: en la CI puede pasar de los 5 s de fábrica.
  testTimeout: 20000,
  // En Jest no hay hilo nativo: carga las versiones en JavaScript de Reanimated y su hilo.
  resolver: 'react-native-reanimated/jest/resolver.js',
  transformIgnorePatterns: convertir,
  // Las de integración necesitan Docker: van con jest.integracion.config.js.
  testPathIgnorePatterns: ['/node_modules/', '\\.integracion\\.test\\.ts$'],
  setupFiles: [
    'react-native-gesture-handler/jestSetup.js',
    '<rootDir>/src/shared/pruebas/preparar.js',
  ],
  setupFilesAfterEnv: ['<rootDir>/src/shared/pruebas/esperar.js'],
  moduleNameMapper: {
    // Los estilos los compila Metro; en las pruebas no hacen falta.
    '\\.css$': '<rootDir>/src/shared/pruebas/estilos-vacios.js',
    // Los íconos sueltos se publican como ESM: Jest usa su versión CommonJS.
    '^lucide-react-native/icons/(.*)$':
      '<rootDir>/node_modules/lucide-react-native/dist/cjs/icons/$1.js',
  },
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}'],
};
