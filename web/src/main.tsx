import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource-variable/inter';
import '@fontsource-variable/outfit';
import './index.css';
import { App } from './app/App.tsx';

const raiz = document.getElementById('root');
if (!raiz) throw new Error('Falta el elemento #root en index.html');

registerSW({ immediate: true });

createRoot(raiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
