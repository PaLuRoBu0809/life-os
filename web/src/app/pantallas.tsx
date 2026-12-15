// Conectan las pantallas de cada feature con la navegación (las features no conocen las rutas).
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PantallaAreas } from '@/features/areas';
import { useUsuarioActual } from '@/features/cuenta';
import { AsistenteHabito } from '@/features/habitos';
import { PantallaHoy } from '@/features/hoy';
import { CAMINOS, PARAMETRO_AREA, caminoNuevoHabito } from './caminos.ts';

export function RutaHoy() {
  return <PantallaHoy enlaceNuevoHabito={caminoNuevoHabito()} />;
}

export function RutaAreas() {
  const userId = useUsuarioActual();
  return <PantallaAreas userId={userId} enlaceNuevoHabito={caminoNuevoHabito} />;
}

export function RutaNuevoHabito() {
  const userId = useUsuarioActual();
  const navegar = useNavigate();
  const [parametros] = useSearchParams();
  return (
    <AsistenteHabito
      userId={userId}
      areaInicial={parametros.get(PARAMETRO_AREA)}
      alTerminar={() => navegar(CAMINOS.HOY)}
      alCancelar={() => navegar(-1)}
    />
  );
}
