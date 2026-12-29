import { useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { sumarDias, sumarMeses } from '@/shared/fechas/momento';
import { escribirNumero, leerNumero } from '@/shared/numeros/numero';
import {
  Aviso,
  Boton,
  Campo,
  CampoFecha,
  Contador,
  Dialogo,
  Encabezado,
  Enlace,
  HojaInferior,
  Segmentos,
  Tarjeta,
  Texto,
} from '@/shared/ui';

import { useRutinas, type Rutina } from '../application/consultas';
import { useProgreso, type MetaMedida, type Progreso } from '../application/consultas-progreso';
import { cambiarMeta, cerrarMeta, crearMeta, pausarMeta, reanudarMeta } from '../application/metas';
import { pesoEn } from '../domain/cuerpo';
import { medirFuerza } from '../domain/fuerza';
import {
  ciclosQueCaben,
  editarNivel,
  fechaDeLlegada,
  LIMITE_META,
  nivelesDelCamino,
  NOMBRE_TIPO_META,
  ritmoNecesario,
  TIPOS_META,
  type Punto,
  type TipoMeta,
} from '../domain/metas';
import { CaminoDeMeta } from './camino-de-meta';
import { ElegirEjercicioDeMeta } from './elegir-ejercicio-de-meta';
import {
  CLASE_DE_NOTA,
  notaDeConstancia,
  notaDeFisico,
  notaDeFuerza,
  type Nota,
} from './textos-de-meta';

const DIRECCIONES = [
  { valor: 'subir', texto: 'Subir' },
  { valor: 'bajar', texto: 'Bajar' },
] as const;
type Direccion = (typeof DIRECCIONES)[number]['valor'];

const MESES_SUGERIDOS = 3;

type Props = {
  /** `null`: meta nueva. */
  readonly id: string | null;
  readonly tipoInicial?: TipoMeta;
  readonly alVolver: () => void;
  readonly alEditarCiclo: () => void;
  readonly alRegistrarPeso: () => void;
  readonly alCrearRutina: () => void;
};

const TextoDeNota = ({ nota }: { readonly nota: Nota }) => (
  <Texto variante="secundario" peso="semi" className={CLASE_DE_NOTA[nota.tono]}>
    {nota.texto}
  </Texto>
);

function Formulario(
  props: Props & {
    readonly progreso: Progreso;
    readonly rutinas: readonly Rutina[];
    readonly meta: MetaMedida | null;
  },
) {
  const { progreso, rutinas, meta, tipoInicial, alVolver } = props;
  const { hoy, marcas, medidas, pasos } = progreso;
  const [tipo, setTipo] = useState<TipoMeta>(meta?.tipo ?? tipoInicial ?? 'fuerza');
  const [ejercicioId, setEjercicioId] = useState(meta?.ejercicioId ?? null);
  const [texto, setTexto] = useState(meta ? escribirNumero(meta.valor) : '');
  const [direccion, setDireccion] = useState<Direccion>(
    meta && meta.valor < (meta.valorInicial ?? 0) ? 'bajar' : 'subir',
  );
  const [fecha, setFecha] = useState(meta?.fecha ?? sumarMeses(hoy, MESES_SUGERIDOS));
  /** Kilos por mes mientras se escriben. `null`: salen de la meta y la fecha. */
  const [ritmo, setRitmo] = useState<string | null>(null);
  const [ciclos, setCiclos] = useState<number | null>(
    meta?.tipo === 'constancia' ? meta.valor : null,
  );
  const [fijos, setFijos] = useState<readonly Punto[]>(meta?.fijos ?? []);
  /** Con qué meta y fecha se escribieron los niveles. */
  const [fijosPara, setFijosPara] = useState(meta && `${meta.valor}|${meta.fecha}`);
  const [hoja, setHoja] = useState<'niveles' | 'cerrar' | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const cambiarTipo = (nuevo: TipoMeta) => {
    setTipo(nuevo);
    setTexto('');
    setFijos([]);
  };

  // Cuánto hay hoy y a dónde se quiere llegar.
  const fuerza = medirFuerza(marcas.get(ejercicioId ?? '') ?? [], hoy);
  const peso = pesoEn(medidas, hoy);
  const entrenosPorCiclo = pasos.filter((paso) => paso !== null).length;
  const yaCompletos = meta?.tipo === 'constancia' ? (meta.actual ?? 0) : 0;
  const maximo = yaCompletos + ciclosQueCaben(hoy, fecha, pasos.length);
  const cuantosCiclos = Math.min(maximo, ciclos ?? maximo);
  const leido = leerNumero(texto);
  const escrito = leido !== null && leido > 0 && leido <= LIMITE_META[tipo] ? leido : null;
  const valor = tipo === 'constancia' ? cuantosCiclos : escrito;
  const actual = { fuerza: fuerza?.actual ?? null, constancia: yaCompletos, fisico: peso }[tipo];
  const alReves =
    tipo === 'fisico' &&
    valor !== null &&
    peso !== null &&
    (direccion === 'subir' ? valor <= peso : valor >= peso);
  const conPlazo = fecha > hoy;
  const falta = {
    fuerza: ejercicioId === null,
    constancia: entrenosPorCiclo === 0 || maximo === 0,
    fisico: peso === null || alReves,
  }[tipo];
  const lista = valor !== null && conPlazo && !falta;

  const inicial = meta?.camino?.inicio ?? (actual === null ? null : { fecha: hoy, valor: actual });
  const camino = lista && inicial ? { inicio: inicial, fijos, fin: { fecha, valor } } : null;
  const niveles = camino ? nivelesDelCamino(tipo, camino, hoy) : [];

  const cambiarFecha = (nueva: string) => {
    setFecha(nueva);
    setRitmo(null);
  };
  const cambiarRitmo = (nuevo: string) => {
    setRitmo(nuevo);
    const kilos = leerNumero(nuevo);
    if (!kilos || peso === null || valor === null || alReves) return;
    const llegada = fechaDeLlegada(peso, valor, direccion === 'subir' ? kilos : -kilos, hoy);
    if (llegada && llegada > hoy) setFecha(llegada);
  };
  const editar = (punto: Punto) => {
    setFijos(editarNivel(fijos, punto));
    setFijosPara(`${valor}|${fecha}`);
  };

  const guardar = async (conFijos: readonly Punto[]) => {
    if (!lista) return;
    setHoja(null);
    setOcupado(true);
    const datos = {
      tipo,
      ejercicioId: tipo === 'fuerza' ? ejercicioId : null,
      valor,
      fecha,
      fijos: conFijos,
    };
    await (meta ? cambiarMeta(meta, datos) : crearMeta(datos)).finally(() => setOcupado(false));
    alVolver();
  };
  const pedirGuardar = () => {
    if (fijos.length > 0 && fijosPara !== `${valor}|${fecha}`) setHoja('niveles');
    else void guardar(fijos);
  };
  const hacer = (accion: Promise<void>) => void accion.then(alVolver);

  const campoFecha = (
    <CampoFecha
      etiqueta="Fecha límite"
      valor={fecha}
      desde={sumarDias(hoy, 1)}
      alCambiar={cambiarFecha}
    />
  );
  const campoValor = (etiqueta: string) => (
    <View className="flex-1">
      <Campo
        etiqueta={etiqueta}
        placeholder="Ej. 60"
        keyboardType="decimal-pad"
        maxLength={6}
        value={texto}
        error={texto.trim() !== '' && escrito === null ? 'Escribe un número válido.' : null}
        onChangeText={(nuevo) => {
          setTexto(nuevo);
          setRitmo(null);
        }}
      />
    </View>
  );

  const cuerpo: Readonly<Record<TipoMeta, () => ReactNode>> = {
    fuerza: () =>
      rutinas.length === 0 ? (
        <Aviso
          titulo="Primero crea una rutina"
          descripcion="La meta es de uno de sus ejercicios."
          accion={{ texto: 'Crear', alTocar: props.alCrearRutina }}
        />
      ) : (
        <>
          {meta ? null : (
            <ElegirEjercicioDeMeta
              rutinas={rutinas}
              progreso={progreso}
              elegido={ejercicioId}
              alElegir={setEjercicioId}
            />
          )}
          <Tarjeta className="gap-3">
            <Texto variante="etiqueta">TU META</Texto>
            <View className="flex-row gap-3">
              {campoValor('Meta (kg de 1RM)')}
              {campoFecha}
            </View>
            {fuerza ? (
              <Texto variante="secundario">
                Hoy: {escribirNumero(fuerza.actual)} kg
                {fuerza.ritmo === null
                  ? ''
                  : ` · tu ritmo ${escribirNumero(fuerza.ritmo)} kg por mes`}
              </Texto>
            ) : null}
            {lista ? (
              <TextoDeNota
                nota={notaDeFuerza({ actual: fuerza?.actual ?? null, valor, hoy, fecha }, fuerza)}
              />
            ) : null}
          </Tarjeta>
        </>
      ),
    constancia: () =>
      entrenosPorCiclo === 0 ? (
        <Aviso
          titulo="Primero arma tu ciclo"
          descripcion="La meta cuenta cuántos completas."
          accion={{ texto: 'Armar', alTocar: props.alEditarCiclo }}
        />
      ) : (
        <Tarjeta className="gap-3">
          <Texto variante="etiqueta">TU META</Texto>
          {campoFecha}
          {maximo === 0 ? (
            <Texto variante="secundario">
              No cabe ningún ciclo de {pasos.length} días antes de esa fecha.
            </Texto>
          ) : (
            <>
              <View className="flex-row items-center justify-between gap-3">
                <Texto className="flex-1">Ciclos completos</Texto>
                <Contador
                  nombre="ciclos"
                  valor={cuantosCiclos}
                  unidad={cuantosCiclos === 1 ? 'ciclo' : 'ciclos'}
                  minimo={1}
                  maximo={maximo}
                  alCambiar={setCiclos}
                />
              </View>
              <Texto variante="secundario">
                {yaCompletos > 0 ? `Llevas ${yaCompletos}. ` : ''}Hasta esa fecha caben{' '}
                {maximo - yaCompletos}.
              </Texto>
              <TextoDeNota nota={notaDeConstancia(cuantosCiclos, maximo)} />
            </>
          )}
        </Tarjeta>
      ),
    fisico: () =>
      peso === null ? (
        <Aviso
          titulo="Primero registra tu peso"
          descripcion="La meta se mide desde ahí."
          accion={{ texto: 'Registrar', alTocar: props.alRegistrarPeso }}
        />
      ) : (
        <Tarjeta className="gap-3">
          <Texto variante="etiqueta">TU META</Texto>
          <Segmentos opciones={DIRECCIONES} activa={direccion} alCambiar={setDireccion} />
          <View className="flex-row gap-3">
            {campoValor('Peso meta (kg)')}
            {campoFecha}
          </View>
          <Texto variante="secundario">Hoy: {escribirNumero(peso)} kg, promedio de la semana</Texto>
          {alReves ? (
            <Aviso
              tipo="atencion"
              titulo="La meta no corresponde a la dirección"
              descripcion={`Elegiste ${direccion}, y ${escribirNumero(valor)} kg no es ${direccion === 'subir' ? 'más' : 'menos'} que lo de hoy.`}
            />
          ) : null}
          {lista ? (
            <>
              <Campo
                etiqueta={direccion === 'subir' ? 'Subir por mes (kg)' : 'Bajar por mes (kg)'}
                keyboardType="decimal-pad"
                maxLength={5}
                value={ritmo ?? escribirNumero(Math.abs(ritmoNecesario(peso, valor, hoy, fecha)))}
                onChangeText={cambiarRitmo}
              />
              <TextoDeNota nota={notaDeFisico({ actual: peso, valor, hoy, fecha })} />
            </>
          ) : null}
        </Tarjeta>
      ),
  };

  const cerrada = meta?.estado === 'cerrada';
  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-4 p-4">
        <Encabezado
          titulo={meta ? (meta.nombre ?? NOMBRE_TIPO_META[meta.tipo]) : 'Nueva meta'}
          antetitulo={meta ? 'Editar meta' : undefined}
          alVolver={alVolver}
        />
        {meta ? null : (
          <Segmentos
            opciones={TIPOS_META.map((valorDeTipo) => ({
              valor: valorDeTipo,
              texto: NOMBRE_TIPO_META[valorDeTipo],
            }))}
            activa={tipo}
            alCambiar={cambiarTipo}
          />
        )}
        {cuerpo[tipo]()}
        {lista ? (
          <CaminoDeMeta
            tipo={tipo}
            hoy={hoy}
            niveles={niveles}
            entrenosPorCiclo={entrenosPorCiclo}
            alEditar={editar}
          />
        ) : null}
        {meta ? (
          <View className="flex-row justify-center gap-4">
            {meta.estado === 'activa' ? (
              <Enlace texto="Pausar" alTocar={() => hacer(pausarMeta(meta.id))} />
            ) : (
              <Enlace
                texto={cerrada ? 'Volver a abrirla' : 'Reanudar'}
                alTocar={() => hacer(reanudarMeta(meta))}
              />
            )}
            {cerrada ? null : <Enlace texto="Cerrar meta" alTocar={() => setHoja('cerrar')} />}
          </View>
        ) : null}
      </ScrollView>
      <View className="p-4">
        <Boton texto="Guardar meta" inactivo={!lista} ocupado={ocupado} alTocar={pedirGuardar} />
      </View>
      <HojaInferior
        visible={hoja === 'niveles'}
        titulo="Cambiaste la meta o la fecha"
        alCerrar={() => setHoja(null)}
      >
        <Texto>Ya habías escrito niveles del camino a mano. ¿Qué hacemos con ellos?</Texto>
        <Boton texto="Conservar mis valores" alTocar={() => void guardar(fijos)} />
        <Boton tipo="secundario" texto="Recalcular todo" alTocar={() => void guardar([])} />
      </HojaInferior>
      <Dialogo
        visible={hoja === 'cerrar'}
        titulo="¿Cerrar esta meta?"
        descripcion="Deja de medirse y de avisarte. Queda guardada con sus números y la puedes volver a abrir."
        textoAccion="Cerrar meta"
        alConfirmar={() => meta && hacer(cerrarMeta(meta.id))}
        alCancelar={() => setHoja(null)}
      />
    </SafeAreaView>
  );
}

/** Crear o editar una meta (HU-GYM-19 a 22). Mockup: Gimnasio › GdNuevaMeta. */
export function PantallaMeta(props: Props) {
  const progreso = useProgreso();
  const rutinas = useRutinas();
  if (!progreso || !rutinas) return null;
  const meta = progreso.metas.find(({ id }) => id === props.id) ?? null;
  if (props.id && !meta) return null;
  return <Formulario {...props} progreso={progreso} rutinas={rutinas} meta={meta} />;
}
