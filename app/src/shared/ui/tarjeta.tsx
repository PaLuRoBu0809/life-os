import { Pressable, View, type ViewProps } from 'react-native';

const CLASE = 'rounded-tarjeta bg-superficie p-4';

type Props = Pick<ViewProps, 'children'> & {
  readonly className?: string;
  readonly alTocar?: () => void;
  /** Lo que lee TalkBack si la tarjeta se toca; sin ella lee el contenido. */
  readonly etiqueta?: string;
};

export function Tarjeta({ children, className = '', alTocar, etiqueta }: Props) {
  if (!alTocar) return <View className={`${CLASE} ${className}`}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      onPress={alTocar}
      className={`${CLASE} active:opacity-80 ${className}`}
    >
      {children}
    </Pressable>
  );
}
