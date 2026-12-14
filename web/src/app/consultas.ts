import { QueryClient } from '@tanstack/react-query';

const UN_MINUTO_MS = 60_000;

export const crearClienteDeConsultas = (): QueryClient =>
  new QueryClient({
    defaultOptions: {
      queries: { staleTime: UN_MINUTO_MS, retry: 1, refetchOnWindowFocus: true },
    },
  });
