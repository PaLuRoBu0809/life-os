const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

const EntornoNativo = require('jest-expo/src/preset/nativeEnvironment');

/**
 * Entorno de Jest con un SQLite de verdad en vez del nativo del teléfono. `@powersync/node` usa hilos y
 * módulos que Jest no sabe cargar: se importa aquí, fuera de su caja de arena.
 * Se pide con `@jest-environment ./src/shared/pruebas/entorno-sqlite.js` al inicio de la prueba.
 */
module.exports = class EntornoSqlite extends EntornoNativo {
  async setup() {
    await super.setup();
    const { PowerSyncDatabase } = await import('@powersync/node');
    this.carpeta = mkdtempSync(path.join(tmpdir(), 'lifeos-'));
    this.bases = [];
    this.global.abrirSqliteDePrueba = (esquema, archivo) => {
      const base = new PowerSyncDatabase({
        schema: esquema,
        database: { dbFilename: archivo, dbLocation: this.carpeta },
        logger: { log: () => undefined },
      });
      this.bases.push(base);
      return base;
    };
  }

  async teardown() {
    await Promise.allSettled(this.bases.map((base) => base.close()));
    rmSync(this.carpeta, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    await super.teardown();
  }
};
