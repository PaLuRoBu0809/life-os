import { describe, expect, it } from 'vitest';
import { debeMostrarGuiaIos, type EntornoDelNavegador } from './instalacion.ts';

const SAFARI_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const CHROME_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1';
const SAFARI_MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const CHROME_ANDROID =
  'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';

const entorno = (cambios: Partial<EntornoDelNavegador>): EntornoDelNavegador => ({
  agenteDeUsuario: SAFARI_IPHONE,
  puntosTactiles: 5,
  instalada: false,
  ...cambios,
});

describe('debeMostrarGuiaIos', () => {
  it('muestra la guía en Safari de iPhone sin instalar', () => {
    expect(debeMostrarGuiaIos(entorno({}))).toBe(true);
  });

  it('no la muestra si la PWA ya está instalada', () => {
    expect(debeMostrarGuiaIos(entorno({ instalada: true }))).toBe(false);
  });

  it('no la muestra en Chrome de iPhone (no puede instalar)', () => {
    expect(debeMostrarGuiaIos(entorno({ agenteDeUsuario: CHROME_IPHONE }))).toBe(false);
  });

  it('la muestra en iPad con iPadOS, que se presenta como Mac táctil', () => {
    expect(debeMostrarGuiaIos(entorno({ agenteDeUsuario: SAFARI_MAC, puntosTactiles: 5 }))).toBe(true);
  });

  it('no la muestra en un Mac de escritorio', () => {
    expect(debeMostrarGuiaIos(entorno({ agenteDeUsuario: SAFARI_MAC, puntosTactiles: 0 }))).toBe(false);
  });

  it('no la muestra en Android (Chrome ofrece su propio aviso)', () => {
    expect(debeMostrarGuiaIos(entorno({ agenteDeUsuario: CHROME_ANDROID }))).toBe(false);
  });
});
