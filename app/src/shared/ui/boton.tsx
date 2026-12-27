import { Pressable, Text } from 'react-native';

type Props = {
  readonly texto: string;
  readonly alTocar: () => void;
  readonly tipo?: 'principal' | 'secundario';
};

export function Boton({ texto, alTocar, tipo = 'principal' }: Props) {
  const principal = tipo === 'principal';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={alTocar}
      className={`min-h-[48px] items-center justify-center rounded-pastilla px-5 py-3 active:opacity-80 ${principal ? 'bg-tinta' : 'bg-relleno'}`}
    >
      <Text
        className={`text-center font-negrita text-cuerpo ${principal ? 'text-superficie' : 'text-tinta'}`}
      >
        {texto}
      </Text>
    </Pressable>
  );
}
