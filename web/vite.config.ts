import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

const src = fileURLToPath(new URL('./src', import.meta.url));

// Integración (Supabase local): solo con `npm run test:integracion` (modo `integracion`).
const PRUEBAS_DE_INTEGRACION = ['src/**/*.integracion.test.ts', 'src/**/*.rls.test.ts'];

export default defineConfig(({ mode }) => {
  const esIntegracion = mode === 'integracion';
  return {
  resolve: { alias: { '@': src } },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Life OS',
        short_name: 'Life OS',
        description: 'Lo que toca hoy, medido según su tipo.',
        lang: 'es',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F4F8F5',
        theme_color: '#0F3B2E',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
      devOptions: { enabled: false },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/configuracion.ts'],
    include: esIntegracion ? PRUEBAS_DE_INTEGRACION : ['src/**/*.test.{ts,tsx}'],
    exclude: esIntegracion ? [] : PRUEBAS_DE_INTEGRACION,
    fileParallelism: !esIntegracion,
    // Las pruebas unitarias nunca hablan con Supabase: valores ficticios para construir el cliente.
    // Las de integración leen web/.env.local (URL y llave de `supabase start`).
    ...(esIntegracion
      ? { testTimeout: 20_000 }
      : { env: { VITE_SUPABASE_URL: 'https://supabase.prueba', VITE_SUPABASE_ANON_KEY: 'llave-de-prueba' } }),
    coverage: {
      provider: 'v8',
      // Incluye los dominios de cada tipo (features/tipos/<tipo>/domain).
      include: ['src/features/**/domain/**'],
      exclude: ['src/features/**/*.test.ts'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
  };
});
