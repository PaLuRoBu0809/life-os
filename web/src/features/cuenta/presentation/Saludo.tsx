import { WifiOff } from 'lucide-react';
import { leerNombreGuardado } from '../application/nombreGuardado.ts';
import { useCompletarZonaHoraria, usePerfil, useSincronizarPerfil } from '../application/usePerfil.ts';
import { useUsuarioActual } from './useUsuarioActual.ts';

/** Criterio 2 ("Hola, <nombre>") y 7 (el nombre cambia en vivo si se edita en otro dispositivo). */
export function Saludo() {
  const userId = useUsuarioActual();
  const perfil = usePerfil(userId);
  useSincronizarPerfil(userId);
  useCompletarZonaHoraria(perfil.data);

  const nombre = perfil.data?.nombreVisible ?? leerNombreGuardado();
  const sinConexion = perfil.isError && !perfil.data;

  return (
    <div>
      <p className="font-titulo text-[22px] font-semibold text-verde dark:text-bien">
        {nombre ? `Hola, ${nombre}` : 'Hola'}
      </p>
      {sinConexion && (
        <output className="mt-1 flex items-center gap-1.5 text-[13px] text-tinta-suave">
          <WifiOff aria-hidden="true" className="size-4" />
          Sin conexión
        </output>
      )}
    </div>
  );
}
