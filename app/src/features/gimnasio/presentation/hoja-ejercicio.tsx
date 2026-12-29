import { useState } from 'react';

import { Boton, Campo, HojaInferior, Texto } from '@/shared/ui';

import { guardarEjercicio } from '../application/acciones';
import type { EjercicioConRutinas } from '../application/consultas';
import { CamposDeEjercicio, useCamposDeEjercicio } from './campos-ejercicio';

type Props = { readonly ejercicio: EjercicioConRutinas; readonly alCerrar: () => void };

/** Cambia el ejercicio en todas sus rutinas a la vez (HU-GYM-04 y 05). */
export function HojaEjercicio({ ejercicio, alCerrar }: Props) {
  const [nombre, setNombre] = useState(ejercicio.nombre);
  const { datos, campos } = useCamposDeEjercicio(ejercicio);
  const guardar = async () => {
    if (!datos) return;
    await guardarEjercicio({ nombre, ...datos }, ejercicio.id);
    alCerrar();
  };
  return (
    <HojaInferior visible titulo={ejercicio.nombre} alCerrar={alCerrar}>
      <Campo etiqueta="Nombre" maxLength={60} value={nombre} onChangeText={setNombre} />
      <CamposDeEjercicio campos={campos} />
      {ejercicio.rutinas.length > 1 ? (
        <Texto variante="secundario">Cambia también en {ejercicio.rutinas.join(', ')}.</Texto>
      ) : null}
      <Boton
        texto="Guardar ejercicio"
        inactivo={!datos || nombre.trim() === ''}
        alTocar={() => void guardar()}
      />
    </HojaInferior>
  );
}
