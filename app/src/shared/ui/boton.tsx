import type { ReactNode } from 'react';
import { Pressable, Text } from 'react-native';

type Props = {
  readonly texto: string;
  readonly alTocar: () => void;
  readonly tipo?: 'principal' | 'secundario' | 'contorno' | 'peligro';
  /** Dibujo a la izquierda del texto. */
  readonly icono?: ReactNode;
  /** Mientras algo está en curso: no recibe toques. */
  readonly ocupado?: boolean;
};

const CLASES = {
  principal: { fondo: 'bg-tinta', letra: 'text-superficie' },
  secundario: { fondo: 'bg-relleno', letra: 'text-tinta' },
  contorno: { fondo: 'bg-superficie border border-borde', letra: 'text-tinta' },
  peligro: { fondo: 'bg-atrasada-texto', letra: 'text-superficie' },
} as const;

export function Boton({ texto, alTocar, tipo = 'principal', icono, ocupado = false }: Props) {
  const { fondo, letra } = CLASES[tipo];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: ocupado, busy: ocupado }}
      disabled={ocupado}
      onPress={alTocar}
      className={`min-h-[48px] flex-row items-center justify-center gap-3 rounded-pastilla px-5 py-3 active:opacity-80 ${fondo} ${ocupado ? 'opacity-50' : ''}`}
    >
      {icono}
      <Text className={`text-center font-negrita text-cuerpo ${letra}`}>{texto}</Text>
    </Pressable>
  );
}
