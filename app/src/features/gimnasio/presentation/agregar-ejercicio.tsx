import { useState } from 'react';
import { Modal, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { escribirNumero, leerNumero } from '@/shared/numeros/numero';
import { Boton, Campo, Encabezado, Tarjeta, Texto } from '@/shared/ui';

import { guardarEjercicio } from '../application/acciones';
import type { EjercicioConRutinas } from '../application/consultas';
import { buscarEjercicios, esElMismo, SERIES, SUGERIDO } from '../domain/ejercicio';
import { CamposDeEjercicio, useCamposDeEjercicio } from './campos-ejercicio';

const MAXIMO_VISIBLE = 30;

type Props = {
  readonly ejercicios: readonly EjercicioConRutinas[];
  /** Los que ya están en esta rutina. */
  readonly puestos: readonly string[];
  readonly alAgregar: (id: string, series: number) => void;
  readonly alCerrar: () => void;
};

function Nuevo({ nombre, alAgregar }: Pick<Props, 'alAgregar'> & { readonly nombre: string }) {
  const { datos, campos } = useCamposDeEjercicio(null);
  const [series, setSeries] = useState(String(SUGERIDO.series));
  const cuantas = leerNumero(series);
  const seriesBien =
    cuantas !== null &&
    Number.isInteger(cuantas) &&
    cuantas >= SERIES.minimo &&
    cuantas <= SERIES.maximo;

  const crear = async () => {
    if (!datos || !seriesBien) return;
    alAgregar(await guardarEjercicio({ nombre, ...datos }), cuantas);
  };

  return (
    <Tarjeta className="gap-3">
      <Texto variante="etiqueta">EJERCICIO NUEVO</Texto>
      <Texto variante="secundario">Todos se registran igual: peso, reps, RIR y descanso.</Texto>
      <CamposDeEjercicio campos={campos} series={{ texto: series, alCambiar: setSeries }} />
      <Boton
        texto={`Crear "${nombre}"`}
        inactivo={!datos || !seriesBien}
        alTocar={() => void crear()}
      />
    </Tarjeta>
  );
}

/** Buscar uno que ya existe o crearlo con su nombre (HU-GYM-04). Mockup: Gimnasio › GdAgregar. */
export function AgregarEjercicio({ ejercicios, puestos, alAgregar, alCerrar }: Props) {
  const [texto, setTexto] = useState('');
  const [creando, setCreando] = useState(false);
  const nombre = texto.trim();
  const encontrados = buscarEjercicios(ejercicios, nombre).slice(0, MAXIMO_VISIBLE);
  const mismo = encontrados.find((ejercicio) => esElMismo(ejercicio.nombre, nombre));

  return (
    <Modal visible animationType="slide" onRequestClose={alCerrar}>
      <SafeAreaView className="flex-1 bg-fondo">
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-4 p-4">
          <Encabezado titulo="Agregar ejercicio" alVolver={alCerrar} />
          <Campo
            etiqueta="Nombre del ejercicio"
            placeholder="Ej. Remo con barra"
            autoFocus
            maxLength={60}
            value={texto}
            onChangeText={(nuevo) => {
              setTexto(nuevo);
              setCreando(false);
            }}
          />
          {mismo ? (
            <Texto variante="secundario" accessibilityLiveRegion="polite">
              Ya tienes “{mismo.nombre}”. Agrégalo para conservar su historial.
            </Texto>
          ) : null}
          {encontrados.length > 0 ? (
            <Tarjeta className="gap-1">
              {encontrados.map((ejercicio) => (
                <View key={ejercicio.id} className="min-h-[56px] flex-row items-center gap-3">
                  <View className="flex-1">
                    <Texto peso="negrita">{ejercicio.nombre}</Texto>
                    <Texto variante="secundario">
                      {ejercicio.rutinas.length > 0
                        ? `En ${ejercicio.rutinas.join(', ')}`
                        : 'En ninguna rutina'}
                      {ejercicio.marca === null
                        ? ''
                        : ` · mejor 1RM ${escribirNumero(ejercicio.marca)} kg`}
                    </Texto>
                  </View>
                  {puestos.includes(ejercicio.id) ? (
                    <Texto variante="secundario">Ya está aquí</Texto>
                  ) : (
                    <Boton
                      texto="Agregar"
                      etiqueta={`Agregar ${ejercicio.nombre}`}
                      alTocar={() => alAgregar(ejercicio.id, SUGERIDO.series)}
                    />
                  )}
                </View>
              ))}
            </Tarjeta>
          ) : null}
          {nombre && !mismo && !creando ? (
            <Boton
              tipo="contorno"
              texto={`Crear "${nombre}" como ejercicio nuevo`}
              alTocar={() => setCreando(true)}
            />
          ) : null}
          {nombre && creando ? <Nuevo nombre={nombre} alAgregar={alAgregar} /> : null}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
