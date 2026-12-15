import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { crearClienteDeConsultas } from './consultas.ts';
import { rutas } from './rutas.tsx';

const enrutador = createBrowserRouter(rutas);

export function App() {
  const [clienteDeConsultas] = useState(crearClienteDeConsultas);
  return (
    <QueryClientProvider client={clienteDeConsultas}>
      <RouterProvider router={enrutador} />
    </QueryClientProvider>
  );
}
