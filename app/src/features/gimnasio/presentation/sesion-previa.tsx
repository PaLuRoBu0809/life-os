import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { BloqueDelDia } from '@/shared/bloques/proveedor';
import { formatearMinuto } from '@/shared/fechas/hora';
import { Boton, ChipFiltro, Encabezado, Tarjeta, Texto, Vacio } from '@/shared/ui';

import { useCiclo, useEjerciciosDeRutina, useRutinas } from '../application/consultas';
import { empezarSesion, marcarSinSeries } from '../application/sesion';
import { detalleDeEjercicio, plural } from './textos';

function Ejercicios({ rutinaId }: { readonly rutinaId: string }) {
  const ejercicios = useEjerciciosDeRutina(rutinaId);
  if (!ejercicios) return null;
  if (ejercicios.length === 0) {
    return (
      <Texto variante="secundario">
        Esta rutina aún no tiene ejercicios. Puedes agregarlos durante la sesión.
      </Texto>
    );
  }
  return (
    <Tarjeta className="gap-3">
      {ejercicios.map(({ ejercicio, series }) => (
        <View key={ejercicio.id}>
          <Texto peso="negrita">{ejercicio.nombre}</Texto>
          <Texto variante="secundario">
            {plural(series, 'serie')} · {detalleDeEjercicio(ejercicio)}
          </Texto>
        </View>
      ))}
    </Tarjeta>
  );
}

type Props = {
  readonly bloque: BloqueDelDia;
  readonly alVolver: () => void;
  readonly alCrearRutina: () => void;
};

/** Antes de empezar, o un entreno que se marcó hecho sin series (HU-GYM-10, criterio 1). */
export function SesionPrevia({ bloque, alVolver, alCrearRutina }: Props) {
  const rutinas = useRutinas();
  const ciclo = useCiclo();
  const [elegida, setElegida] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  if (!rutinas || !ciclo) return null;

  const suya = rutinas.find(({ id }) => id === bloque.objetoId);
  const rutina =
    suya ?? rutinas.find(({ id }) => id === (elegida ?? ciclo.hoy?.rutinaId)) ?? rutinas[0];
  const hecho = bloque.estado === 'hecho' || bloque.estado === 'parcial';
  const empezar = async (rutinaId: string) => {
    setOcupado(true);
    await empezarSesion(bloque.id, rutinaId).finally(() => setOcupado(false));
  };

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-4 p-4">
        <Encabezado
          titulo={suya?.nombre ?? bloque.titulo ?? 'Entreno'}
          antetitulo={`${formatearMinuto(bloque.inicio)} a ${formatearMinuto(bloque.fin)}`}
          alVolver={alVolver}
        />
        {hecho ? (
          <Tarjeta className="gap-1">
            <Texto peso="negrita">{bloque.resumen ?? 'Hecho'}</Texto>
            <Texto variante="secundario">Lo marcaste sin registrar series.</Texto>
          </Tarjeta>
        ) : null}
        {!suya && rutinas.length > 0 ? (
          <View className="gap-2">
            <Texto peso="negrita">¿Qué rutina haces?</Texto>
            <View className="flex-row flex-wrap gap-2">
              {rutinas.map(({ id, nombre }) => (
                <ChipFiltro
                  key={id}
                  texto={nombre}
                  activo={id === rutina?.id}
                  alTocar={() => setElegida(id)}
                />
              ))}
            </View>
          </View>
        ) : null}
        {rutina ? (
          <Ejercicios key={rutina.id} rutinaId={rutina.id} />
        ) : (
          <Vacio
            area="gimnasio"
            titulo="Crea tu primera rutina"
            descripcion="Con ella registras tus series y ves cómo avanzas."
            accion={{ texto: 'Nueva rutina', alTocar: alCrearRutina }}
          />
        )}
      </ScrollView>
      <View className="gap-3 p-4">
        {rutina ? (
          <Boton
            texto={hecho ? 'Registrar series' : 'Empezar'}
            ocupado={ocupado}
            alTocar={() => void empezar(rutina.id)}
          />
        ) : null}
        {hecho ? null : (
          <Boton
            tipo="secundario"
            texto="Marcar como hecho sin series"
            alTocar={() => void marcarSinSeries(bloque.id).then(alVolver)}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
