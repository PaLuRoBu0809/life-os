import { Pressable } from 'react-native';

import { Texto } from './texto';

type Props = {
  readonly texto: string;
  readonly alTocar: () => void;
  readonly peligro?: boolean;
};

/** Acción de menor peso que un botón: "Editar ciclo", "Borrar rutina". */
export function Enlace({ texto, alTocar, peligro = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={alTocar}
      className="min-h-[44px] items-center justify-center px-2 active:opacity-70"
    >
      <Texto
        variante="secundario"
        peso="negrita"
        className={`underline ${peligro ? 'text-atrasada-texto' : 'text-tinta'}`}
      >
        {texto}
      </Texto>
    </Pressable>
  );
}
