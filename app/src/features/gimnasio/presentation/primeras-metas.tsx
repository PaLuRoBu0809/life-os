import Check from 'lucide-react-native/icons/check';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { formatearPlazo } from '@/shared/fechas/fecha-corta';
import { sumarDias, sumarMeses } from '@/shared/fechas/momento';
import { escribirNumero } from '@/shared/numeros/numero';
import { Aviso, COLOR, Enlace, Marco, Tarjeta, Texto, type Accion } from '@/shared/ui';

import { cerrarAsistente } from '../application/acciones';
import { useMisDatos } from '../application/consultas';
import { useProgreso } from '../application/consultas-progreso';
import { crearMeta, type DatosDeMeta } from '../application/metas';
import { pesoEn } from '../domain/cuerpo';
import { NOMBRE_FASE, type Fase } from '../domain/fisico';
import type { TipoMeta } from '../domain/metas';
import { escribirValor } from './textos-de-meta';

const CICLOS_SUGERIDOS = 4;
/** Dos de margen: es una primera meta. */
const CICLOS_DE_PLAZO = CICLOS_SUGERIDOS + 2;
const MESES_DE_FISICO = 6;
const KILOS_POR_FASE: Partial<Readonly<Record<Fase, number>>> = { volumen: 2, definicion: -3 };

type Sugerida = {
  readonly datos: DatosDeMeta & { readonly tipo: 'constancia' | 'fisico' };
  readonly titulo: string;
  readonly detalle: string;
};

type Props = {
  readonly pasos: { readonly actual: number; readonly total: number };
  readonly antetitulo: string;
  readonly otra: Accion;
  /** Abre la pantalla de crear una meta de ese tipo. */
  readonly alEditar: (tipo: TipoMeta) => void;
};

/** Paso 5 del asistente: sugerencias para marcar o cambiar. Mockup: Gimnasio › GdConfig5. */
export function PrimerasMetas({ alEditar, ...marco }: Props) {
  const progreso = useProgreso();
  const datos = useMisDatos();
  const [quitadas, setQuitadas] = useState<readonly TipoMeta[]>([]);
  const [ocupado, setOcupado] = useState(false);
  if (!progreso || !datos) return null;
  const { hoy, pasos, medidas, metas } = progreso;
  const { fase } = datos;
  const peso = pesoEn(medidas, hoy);
  const kilos = fase ? KILOS_POR_FASE[fase] : undefined;

  const sugeridas: Sugerida[] = [];
  const nueva = { ejercicioId: null, fijos: [] };
  if (pasos.some((paso) => paso !== null)) {
    const fecha = sumarDias(hoy, pasos.length * CICLOS_DE_PLAZO);
    sugeridas.push({
      datos: { ...nueva, tipo: 'constancia', valor: CICLOS_SUGERIDOS, fecha },
      titulo: `Constancia · ${escribirValor('constancia', CICLOS_SUGERIDOS)}`,
      detalle: `Antes del ${formatearPlazo(fecha, hoy)} · no faltar o recuperar`,
    });
  }
  if (peso !== null && fase && kilos) {
    const fecha = sumarMeses(hoy, MESES_DE_FISICO);
    const valor = Math.round(peso + kilos);
    sugeridas.push({
      datos: { ...nueva, tipo: 'fisico', valor, fecha },
      titulo: `Físico · ${kilos > 0 ? 'subir' : 'bajar'} a ${escribirNumero(valor)} kg`,
      detalle: `Antes del ${formatearPlazo(fecha, hoy)} · fase ${NOMBRE_FASE[fase].toLowerCase()}`,
    });
  }
  const yaCreada = (tipo: TipoMeta) => metas.some((meta) => meta.tipo === tipo);
  const porElegir = sugeridas.filter(({ datos: { tipo } }) => !yaCreada(tipo));
  const terminar = async () => {
    setOcupado(true);
    for (const { datos: meta } of porElegir) {
      if (!quitadas.includes(meta.tipo)) await crearMeta(meta);
    }
    await cerrarAsistente();
  };

  return (
    <Marco
      {...marco}
      titulo="Tus primeras metas"
      descripcion="Son sugerencias para empezar. Se guardan las que dejes marcadas."
      seguir={{
        texto: 'Terminar configuración',
        alTocar: () => void terminar().finally(() => setOcupado(false)),
        inactivo: ocupado,
      }}
    >
      {metas.length > 0 ? (
        <Tarjeta className="gap-1">
          <Texto variante="etiqueta">YA CREADAS</Texto>
          {metas.map(({ id, tipo, nombre, valor, fecha }) => (
            <Texto key={id} peso="negrita">
              {nombre ? `${nombre} · ` : ''}
              {escribirValor(tipo, valor)} al {formatearPlazo(fecha, hoy)}
            </Texto>
          ))}
        </Tarjeta>
      ) : null}
      {porElegir.map(({ datos: { tipo }, titulo, detalle }) => {
        const marcada = !quitadas.includes(tipo);
        return (
          <Tarjeta key={tipo} className="flex-row items-center gap-2">
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: marcada }}
              accessibilityLabel={`${titulo}. ${detalle}`}
              onPress={() =>
                setQuitadas(
                  marcada ? [...quitadas, tipo] : quitadas.filter((otra) => otra !== tipo),
                )
              }
              className="min-h-[44px] flex-1 flex-row items-center gap-3 active:opacity-70"
            >
              <View
                className={`h-7 w-7 items-center justify-center rounded-chip border-2 ${marcada ? 'border-tinta bg-tinta' : 'border-borde'}`}
              >
                {marcada ? <Check size={16} color={COLOR.superficie} strokeWidth={3} /> : null}
              </View>
              <View className="flex-1">
                <Texto peso="negrita">{titulo}</Texto>
                <Texto variante="secundario">{detalle}</Texto>
              </View>
            </Pressable>
            <Enlace texto="Editar" alTocar={() => alEditar(tipo)} />
          </Tarjeta>
        );
      })}
      <Aviso
        titulo="Las de fuerza, con tu historial"
        descripcion="Después de 3 sesiones de un ejercicio la app sabe a qué ritmo subes. Las creas en Gimnasio › Metas."
      />
    </Marco>
  );
}
