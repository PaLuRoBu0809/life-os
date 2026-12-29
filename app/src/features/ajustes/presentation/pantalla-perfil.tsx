import { useState } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, Campo, Encabezado } from '@/shared/ui';

import { cambiarPerfil } from '../application/acciones';
import { usePerfil } from '../application/consultas';
import { MENSAJE_DE_PERFIL, type FallaDePerfil } from '../domain/perfil';

/** Cambiar el nombre (HU-AJU-12). La foto y la zona horaria llegan en la E40. Mockup: JdPerfil. */
export function PantallaPerfil({ alVolver }: { readonly alVolver: () => void }) {
  const perfil = usePerfil();
  /** `null`: la persona aún no escribe y se ve el nombre guardado. */
  const [escrito, setEscrito] = useState<string | null>(null);
  const [falla, setFalla] = useState<FallaDePerfil | null>(null);
  const nombre = escrito ?? perfil?.nombre ?? '';

  const guardar = async () => {
    const resultado = await cambiarPerfil({ nombre });
    if (!resultado.ok) return setFalla(resultado.falla);
    alVolver();
  };

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-4 p-4">
        <Encabezado titulo="Perfil" alVolver={alVolver} />
        <Campo
          etiqueta="Nombre"
          value={nombre}
          onChangeText={setEscrito}
          onSubmitEditing={() => void guardar()}
          autoComplete="name"
          error={falla && MENSAJE_DE_PERFIL[falla]}
        />
        <Boton texto="Guardar" alTocar={() => void guardar()} />
      </ScrollView>
    </SafeAreaView>
  );
}
