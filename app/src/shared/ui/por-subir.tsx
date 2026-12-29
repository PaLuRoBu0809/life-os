import Cloud from 'lucide-react-native/icons/cloud';
import { View } from 'react-native';

import { Texto } from './texto';
import { COLOR } from './tokens';

/** Marca discreta de lo que falta por respaldar (HU-AJU-19). Desaparece al subirlo. Mockup: JdOffline. */
export function PorSubir({ cantidad }: { readonly cantidad: number }) {
  if (cantidad === 0) return null;
  return (
    <View
      accessible
      accessibilityLabel={`${cantidad} ${cantidad === 1 ? 'cambio' : 'cambios'} por subir`}
      className="flex-row items-center gap-1"
    >
      <Cloud size={16} color={COLOR['tinta-media']} strokeWidth={2.2} />
      <Texto variante="secundario" peso="negrita">
        {cantidad} por subir
      </Texto>
    </View>
  );
}
