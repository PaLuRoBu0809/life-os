const { realpathSync } = require('node:fs');

// En Windows, si la terminal abre la carpeta como `c:\` en vez de `C:\`, Jest carga React dos veces
// y fallan los hooks. Se normaliza la ruta antes de empezar.
const raiz = realpathSync.native(__dirname);
if (process.cwd() !== raiz) process.chdir(raiz);

/** @type {import('jest').Config} */
module.exports = {
  rootDir: raiz,
  preset: 'jest-expo',
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}'],
};
