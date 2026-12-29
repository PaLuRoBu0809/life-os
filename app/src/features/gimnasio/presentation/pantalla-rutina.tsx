import Trash2 from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Boton,
  Campo,
  COLOR_ESTADO,
  Contador,
  Dialogo,
  Encabezado,
  Enlace,
  ListaOrdenable,
  moverEnLista,
  Tarjeta,
  Texto,
} from '@/shared/ui';

import { borrarRutina, guardarRutina } from '../application/acciones';
import {
  useCiclo,
  useEjercicios,
  useEjerciciosDeRutina,
  useRutinas,
  type CicloDeHoy,
  type EjercicioConRutinas,
  type Rutina,
} from '../application/consultas';
import { quitarRutina } from '../domain/ciclo';
import { SERIES } from '../domain/ejercicio';
import { AgregarEjercicio } from './agregar-ejercicio';
import { HojaEjercicio } from './hoja-ejercicio';
import { detalleDeEjercicio, plural } from './textos';

type EnRutina = { readonly id: string; readonly series: number };

function textoAlBorrar({ pasos }: CicloDeHoy, rutina: Rutina): string {
  const { pasos: quedan, quitados } = quitarRutina(pasos, 1, rutina.id);
  const historial = 'El historial de sus ejercicios se conserva.';
  if (quitados.length === 0) return historial;
  const cuales =
    quitados.length === 1
      ? `del paso ${quitados[0]}`
      : `de los pasos ${quitados.slice(0, -1).join(', ')} y ${quitados.at(-1)}`;
  const queda =
    quedan.length === 0
      ? 'que quedará vacío'
      : `que pasará a tener ${plural(quedan.length, 'día')}`;
  return `Se quitará ${cuales} de tu ciclo, ${queda}. ${historial}`;
}

type PropsEdicion = {
  readonly rutina: Rutina | null;
  readonly iniciales: readonly EnRutina[];
  readonly ejercicios: readonly EjercicioConRutinas[];
  readonly ciclo: CicloDeHoy;
  readonly alVolver: () => void;
};

function Edicion({ rutina, iniciales, ejercicios, ciclo, alVolver }: PropsEdicion) {
  const [nombre, setNombre] = useState(rutina?.nombre ?? '');
  const [puestos, setPuestos] = useState(iniciales);
  const [abierto, setAbierto] = useState<'agregar' | 'borrar' | null>(null);
  const [editando, setEditando] = useState<string | null>(null);

  const visibles = puestos.flatMap(({ id, series }) => {
    const ejercicio = ejercicios.find((otro) => otro.id === id);
    return ejercicio ? [{ clave: id, nombre: ejercicio.nombre, series, ejercicio }] : [];
  });
  const enEdicion = ejercicios.find(({ id }) => id === editando);

  const guardar = async () => {
    await guardarRutina({ nombre, ejercicios: [...puestos] }, rutina?.id);
    alVolver();
  };
  const borrar = async () => {
    if (rutina) await borrarRutina(rutina.id);
    alVolver();
  };

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-4 p-4">
        <Encabezado titulo={rutina ? 'Editar rutina' : 'Nueva rutina'} alVolver={alVolver}>
          <Texto variante="secundario" className="self-center">
            {plural(puestos.length, 'ejercicio')}
          </Texto>
        </Encabezado>
        <Campo
          etiqueta="Nombre"
          placeholder="Ej. Torso"
          maxLength={40}
          value={nombre}
          onChangeText={setNombre}
        />
        {visibles.length > 0 ? (
          <>
            <Texto variante="secundario">
              Arrastra para ordenar. Toca un ejercicio para cambiar su descanso o su salto de peso.
            </Texto>
            <Tarjeta className="px-1 py-1">
              <ListaOrdenable
                elementos={visibles}
                alMover={(desde, hasta) => setPuestos(moverEnLista(puestos, desde, hasta))}
                dibujar={({ clave, nombre: suNombre, series, ejercicio }) => (
                  <View className="min-h-[68px] flex-row items-center gap-1 py-2">
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${suNombre}. ${detalleDeEjercicio(ejercicio)}. Editar`}
                      onPress={() => setEditando(clave)}
                      className="min-h-[44px] flex-1 justify-center active:opacity-70"
                    >
                      <Texto peso="negrita">{suNombre}</Texto>
                      <Texto variante="secundario">{detalleDeEjercicio(ejercicio)}</Texto>
                    </Pressable>
                    <Contador
                      nombre={`series de ${suNombre}`}
                      valor={series}
                      unidad="ser."
                      {...SERIES}
                      alCambiar={(nuevas) =>
                        setPuestos(
                          puestos.map((otro) =>
                            otro.id === clave ? { ...otro, series: nuevas } : otro,
                          ),
                        )
                      }
                    />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Quitar ${suNombre}`}
                      onPress={() => setPuestos(puestos.filter(({ id }) => id !== clave))}
                      className="h-11 w-11 items-center justify-center active:opacity-70"
                    >
                      <Trash2 size={18} color={COLOR_ESTADO.atrasada.texto} strokeWidth={2.2} />
                    </Pressable>
                  </View>
                )}
              />
            </Tarjeta>
          </>
        ) : null}
        <Boton tipo="contorno" texto="+ Agregar ejercicio" alTocar={() => setAbierto('agregar')} />
        <Texto variante="secundario">
          Los pesos no se escriben aquí: salen de tu última sesión y del objetivo que dejaste.
        </Texto>
        {rutina ? (
          <Enlace peligro texto="Borrar rutina" alTocar={() => setAbierto('borrar')} />
        ) : null}
      </ScrollView>
      <View className="p-4">
        <Boton
          texto="Guardar rutina"
          inactivo={nombre.trim() === ''}
          alTocar={() => void guardar()}
        />
      </View>
      {abierto === 'agregar' ? (
        <AgregarEjercicio
          ejercicios={ejercicios}
          puestos={puestos.map(({ id }) => id)}
          alAgregar={(id, series) => {
            setPuestos([...puestos, { id, series }]);
            setAbierto(null);
          }}
          alCerrar={() => setAbierto(null)}
        />
      ) : null}
      {enEdicion ? (
        <HojaEjercicio ejercicio={enEdicion} alCerrar={() => setEditando(null)} />
      ) : null}
      {rutina ? (
        <Dialogo
          visible={abierto === 'borrar'}
          tipo="peligro"
          titulo={`¿Borrar la rutina ${rutina.nombre}?`}
          descripcion={textoAlBorrar(ciclo, rutina)}
          textoAccion="Borrar"
          alConfirmar={() => void borrar()}
          alCancelar={() => setAbierto(null)}
        />
      ) : null}
    </SafeAreaView>
  );
}

type Props = {
  /** `null`: rutina nueva. */
  readonly id: string | null;
  readonly alVolver: () => void;
};

/** HU-GYM-03 a 05. Mockups: Gimnasio › GdEditarRutina, GdAgregar y GdBorrar. */
export function PantallaRutina({ id, alVolver }: Props) {
  const rutinas = useRutinas();
  const ejercicios = useEjercicios();
  const suyos = useEjerciciosDeRutina(id ?? '');
  const ciclo = useCiclo();
  if (!rutinas || !ejercicios || !suyos || !ciclo) return null;
  return (
    <Edicion
      rutina={rutinas.find((rutina) => rutina.id === id) ?? null}
      iniciales={suyos.map(({ ejercicio, series }) => ({ id: ejercicio.id, series }))}
      ejercicios={ejercicios}
      ciclo={ciclo}
      alVolver={alVolver}
    />
  );
}
