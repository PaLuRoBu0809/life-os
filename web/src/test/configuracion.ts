import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Las pruebas de integración corren en Node (sin DOM); solo las de jsdom limpian pantalla y almacenamiento.
const hayDom = typeof window !== 'undefined';

afterEach(() => {
  if (!hayDom) return;
  cleanup();
  window.localStorage.clear();
});
