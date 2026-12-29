import { Pressable, Text, View } from 'react-native';

type Props<V extends string> = {
  readonly opciones: readonly { readonly valor: V; readonly texto: string }[];
  readonly activa: V;
  readonly alCambiar: (valor: V) => void;
};

/** Pestañas dentro de una pantalla: "Rutinas · Metas · Progreso". Cambian sin animación. */
export function Segmentos<V extends string>({ opciones, activa, alCambiar }: Props<V>) {
  return (
    <View accessibilityRole="tablist" className="flex-row rounded-pastilla bg-relleno p-1">
      {opciones.map(({ valor, texto }) => {
        const elegida = valor === activa;
        return (
          <Pressable
            key={valor}
            accessibilityRole="tab"
            accessibilityState={{ selected: elegida }}
            onPress={() => alCambiar(valor)}
            className={`min-h-[44px] flex-1 items-center justify-center rounded-pastilla px-2 ${elegida ? 'bg-tinta' : ''}`}
          >
            <Text
              className={`font-negrita text-secundario ${elegida ? 'text-superficie' : 'text-tinta-media'}`}
            >
              {texto}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
