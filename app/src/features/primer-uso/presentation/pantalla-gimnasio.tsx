import { useState } from 'react';

import { EditorDePrimerCiclo, guardarPrimerCiclo, PRIMER_CICLO_VACIO } from '@/features/gimnasio';
import { Texto } from '@/shared/ui';

import { responderPaso } from '../application/acciones';
import type { Paso } from '../domain/recorrido';
import { MarcoDePaso } from './marco-de-paso';

type Props = { readonly alSeguir: (paso: Paso | null) => void };

/** HU-AJU-07. Mockup: Primer uso › JdGym. */
export function PantallaPrimerCiclo({ alSeguir }: Props) {
  const [ciclo, setCiclo] = useState(PRIMER_CICLO_VACIO);
  const seguir = async () => {
    await guardarPrimerCiclo({ pasos: [...ciclo.pasos], empiezaEn: ciclo.empiezaEn });
    alSeguir(await responderPaso('gimnasio', 'hecho'));
  };
  return (
    <MarcoDePaso
      paso="gimnasio"
      titulo="Arma tu ciclo"
      descripcion="Escribe las rutinas y los descansos en orden. Toca en cuál empiezas hoy."
      saltar={{
        texto: 'Saltar',
        alTocar: () => void responderPaso('gimnasio', 'saltado').then(alSeguir),
      }}
      seguir={{
        texto: 'Seguir',
        alTocar: () => void seguir(),
        inactivo: !ciclo.pasos.some((paso) => paso !== null),
      }}
    >
      <EditorDePrimerCiclo ciclo={ciclo} alCambiar={setCiclo} />
      <Texto variante="secundario">
        Los ejercicios de cada rutina los agregas después en Gimnasio.
      </Texto>
    </MarcoDePaso>
  );
}
