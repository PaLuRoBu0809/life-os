const base = require('./jest.config.js');

/**
 * Pruebas contra un Supabase local (`npm run test:integracion`), separadas de `npm test` porque necesitan Docker.
 * @type {import('jest').Config}
 */
module.exports = {
  rootDir: base.rootDir,
  testEnvironment: 'node',
  testMatch: ['**/*.integracion.test.ts'],
  transform: { '\\.[jt]sx?$': ['babel-jest', { presets: ['babel-preset-expo'] }] },
  transformIgnorePatterns: ['/node_modules/(?!(@powersync|uuid)/)'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  globalSetup: '<rootDir>/src/shared/pruebas/conectar-supabase.js',
  testTimeout: 20000,
};
