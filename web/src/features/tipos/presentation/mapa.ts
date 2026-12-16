// Formulario de captura de cada tipo (P-26). Fuerza no está: su sesión tiene pantalla propia (spec 005).
import { FormularioBienestar } from '../bienestar/presentation/FormularioBienestar.tsx';
import { FormularioHabilidad } from '../habilidad/presentation/FormularioHabilidad.tsx';
import { FormularioLectura } from '../lectura/presentation/FormularioLectura.tsx';
import { FormularioProyecto } from '../proyecto/presentation/FormularioProyecto.tsx';
import { FormularioPersonalizado } from '../personalizado/presentation/FormularioPersonalizado.tsx';
import type { MapaDeFormularios } from './formularios.ts';

export const FORMULARIOS_DE_TIPO: MapaDeFormularios = {
  PERSONALIZADO: FormularioPersonalizado,
  LECTURA: FormularioLectura,
  BIENESTAR: FormularioBienestar,
  PROYECTO: FormularioProyecto,
  HABILIDAD: FormularioHabilidad,
};
