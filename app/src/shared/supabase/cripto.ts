import * as Crypto from 'expo-crypto';

/**
 * Hermes no trae `crypto`. Sin esto, Supabase arma el secreto de la entrada con Google con `Math.random`
 * y lo manda sin cifrar. Se importa antes de crear el cliente.
 */
if (typeof globalThis.crypto?.subtle === 'undefined') {
  Object.defineProperty(globalThis, 'crypto', {
    configurable: true,
    value: {
      getRandomValues: Crypto.getRandomValues,
      randomUUID: Crypto.randomUUID,
      subtle: {
        digest: (algoritmo: Crypto.CryptoDigestAlgorithm, datos: BufferSource) =>
          Crypto.digest(algoritmo, datos),
      },
    },
  });
}
