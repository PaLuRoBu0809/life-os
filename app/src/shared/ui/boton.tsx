import { Pressable, Text } from 'react-native';

type Props = {
  readonly texto: string;
  readonly alTocar: () => void;
  readonly tipo?: 'principal' | 'secundario' | 'peligro';
};

const CLASES = {
  principal: { fondo: 'bg-tinta', letra: 'text-superficie' },
  secundario: { fondo: 'bg-relleno', letra: 'text-tinta' },
  peligro: { fondo: 'bg-atrasada-texto', letra: 'text-superficie' },
} as const;

export function Boton({ texto, alTocar, tipo = 'principal' }: Props) {
  const { fondo, letra } = CLASES[tipo];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={alTocar}
      className={`min-h-[48px] items-center justify-center rounded-pastilla px-5 py-3 active:opacity-80 ${fondo}`}
    >
      <Text className={`text-center font-negrita text-cuerpo ${letra}`}>{texto}</Text>
    </Pressable>
  );
}
