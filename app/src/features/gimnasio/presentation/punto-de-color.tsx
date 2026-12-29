import { View } from 'react-native';

export function PuntoDeColor({ color }: { readonly color: string }) {
  return <View className="h-[10px] w-[10px] rounded-pastilla" style={{ backgroundColor: color }} />;
}
